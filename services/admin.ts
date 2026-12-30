import { z } from 'zod'
import { catalog, db, point, tableFor } from './db'
import { check } from './auth'
import { id, locationSchema, pair, record, source } from '@/models/schema'
import type { User } from '@/types'
export async function adminView() {
  const d = await db()
  async function list(n: string) {
    return d
      .collection(n)
      .find({}, { projection: { _id: 0, history: 0, fingerprint: 0 } })
      .sort({ created: -1 })
      .limit(250)
      .toArray()
  }
  const [queue, people, logs, complaints, stats] = await Promise.all(
    ['Contributions', 'Users', 'ModerationLogs', 'Complaints', 'SearchCounts'].map(list),
  )
  return { queue, people, logs, complaints, stats }
}
const command = z.object({
  action: z.enum(['approve', 'decline', 'correct', 'role', 'resolve', 'remove', 'publish', 'merge']),
  kind: z.enum(['record', 'place', 'source', 'pair']).default('record'),
  target: id,
  note: z.string().max(500).default(''),
  payload: z.unknown().optional(),
  locationChecked: z.boolean().optional(),
  rightsChecked: z.boolean().optional(),
})
export async function moderate(raw: unknown, actor: User) {
  check(actor.role === 'admin', 403)
  const { action, kind, target, note, payload, locationChecked, rightsChecked } = command.parse(raw)
  const d = await db(),
    now = new Date(),
    current = await catalog()
  check(!current.offline, 503)
  const old = current.records.find((r) => r.id === target)
  let table =
    kind === 'record'
      ? old
        ? tableFor(old)
        : 'ArchiveRecords'
      : kind === 'place'
        ? 'Locations'
        : kind === 'source'
          ? 'ArchiveSources'
          : 'BeforeAfterPairs'
  const queue = d.collection('Contributions')
  if (action === 'role') {
    check(actor.id !== target && ['admin', 'member', 'disabled'].includes(note))
    await d
      .collection('Users')
      .updateOne(
        { id: target },
        { $set: { role: note === 'admin' ? 'admin' : 'member', disabled: note === 'disabled' } },
      )
    await d.collection('Sessions').deleteMany({ user: target })
  } else if (action === 'resolve') {
    await d.collection('Complaints').updateOne({ id: target }, { $set: { status: 'resolved', note } })
  } else if (action === 'decline' || action === 'correct') {
    check(note.trim())
    await queue.updateOne(
      { id: target, status: { $in: ['pending', 'correction'] } },
      { $set: { status: action === 'decline' ? 'rejected' : 'correction', note, updated: now } },
    )
  } else if (action === 'remove' || action === 'merge') {
    check(
      kind !== 'place' ||
        (current.places.some((p) => p.id === target && p.kind === 'place') &&
          !current.records.some((r) => r.place === target)),
    )
    if (action === 'merge') {
      check(
        kind === 'record' &&
          old &&
          note !== target &&
          current.records.some((r) => r.id === note && r.type === old.type && r.place === old.place),
      )
      const bookmarks = d.collection('Bookmarks')
      for (const b of await bookmarks.find({ record: target }).toArray()) {
        await bookmarks.updateOne(
          { user: b.user, record: note },
          { $setOnInsert: { id: b.user + '-' + note, created: now } },
          { upsert: true },
        )
        await bookmarks.deleteOne({ _id: b._id })
      }
      await d
        .collection('UserCollections')
        .updateMany({ records: target }, [
          { $set: { records: { $setUnion: [{ $setDifference: ['$records', [target]] }, [note]] } } },
        ])
      for (const side of ['before', 'after'])
        await d.collection('BeforeAfterPairs').updateMany({ [side]: target }, { $set: { [side]: note } })
    }
    await d
      .collection(table)
      .updateOne({ id: target }, { $set: { status: 'removed', updated: now } }, { upsert: true })
    if (kind === 'record') await queue.updateOne({ id: target }, { $set: { status: 'withdrawn' } })
  } else {
    const value = { record, place: locationSchema, source, pair }[kind].parse(payload)
    check(value.id === target)
    check(action !== 'approve' || kind === 'record')
    if ('type' in value) {
      check(!old || tableFor(old) === tableFor(value))
      if (value.type === 'memory') check(!value.download)
      if (value.verified)
        check(!!value.url || action === 'approve' || !!old?.contributor, 400, 'Supply a supporting source')
      if (value.type === 'photo') check(value.image || value.url)
      table = tableFor(value)
      check(value.place === 'bangladesh' || current.places.some((p) => p.id === value.place))
      check(rightsChecked && locationChecked, 400, 'Verify rights and location')
      check(!value.image || value.license)
      check(
        !value.media ||
          (value.type === 'video' &&
            [
              'www.youtube.com',
              'youtu.be',
              'archive.org',
              'res.cloudinary.com',
              'upload.wikimedia.org',
            ].includes(new URL(value.media).hostname)),
      )
      check(!value.download || !!value.license)
      if (value.type === 'satellite')
        check(value.image && value.date && value.bounds && value.resolution && value.url)
      if (value.type === 'map') check(value.image && value.url)
      if (value.type === 'event') check(value.year && value.url)
      if (value.url && value.type !== 'event')
        check(
          !current.records.some((r) => r.id !== target && r.url === value.url),
          409,
          'Duplicate source URL',
        )
      if (action === 'approve') {
        const sub = await queue.findOne({ id: target, status: { $in: ['pending', 'correction'] } })
        check(sub && !old, 409, 'Submission already reviewed')
        value.contributor = 'Community'
        value.source = 'TimeLens community'
      }
      const p = current.places.find((x) => x.id === value.place)
      value.district = p?.district
      value.upazila = p?.upazila
    } else if ('before' in value) {
      const l = current.records.find((r) => r.id === value.before),
        r = current.records.find((r) => r.id === value.after)
      check(
        l?.image &&
          r?.image &&
          l.place === r.place &&
          l.id !== r.id &&
          l.type === 'photo' &&
          r.type === 'photo' &&
          l.verified &&
          r.verified &&
          locationChecked,
      )
    } else if ('kind' in value)
      check(
        value.kind === 'place' &&
          value.source &&
          current.places.some((p) => p.id === value.district && p.kind === 'district'),
      )
    else check(value.mode === 'link' || ['commons', 'wikidata', 'internet'].includes(value.id))
    const obj = {
      ...value,
      ...('lat' in value ? point(value) : {}),
      updated: now.toISOString(),
      status: 'published',
    }
    await d
      .collection(table)
      .replaceOne({ id: target }, { ...obj, added: old?.added || now.toISOString() }, { upsert: true })
    if (action === 'approve' && kind === 'record') {
      await queue.updateOne({ id: target }, { $set: { status: 'published', updated: now, note } })
      await d.collection('MediaAssets').updateOne({ id: target }, { $set: { status: 'published' } })
    }
  }
  await d.collection('ModerationLogs').insertOne({
    id: crypto.randomUUID(),
    action,
    actor: actor.id,
    target,
    note,
    kind,
    locationChecked,
    rightsChecked,
    created: now,
  })
  return { ok: true }
}
