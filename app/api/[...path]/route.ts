import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { catalog, db } from '@/services/db'
import { check, limit, user, flags, Issue, sameOrigin, google, emailAuth, logout } from '@/services/auth'
import { contribute } from '@/services/contribute'
import { moderate, adminView } from '@/services/admin'
import { id, text, complaint } from '@/models/schema'
import { discover } from '@/adapters/archive'
import { matches, filterEntries, resolve, unique } from '@/lib/search'
import { belongs } from '@/data/catalog'
import type { Entry } from '@/types'
const json = (v: unknown, status = 200) =>
  NextResponse.json(v, { status, headers: { 'Cache-Control': 'private, no-store' } })
type Context = { params: Promise<{ path: string[] }> }
async function handler(req: NextRequest, ctx: Context) {
  try {
    const key = (await ctx.params).path.join('/'),
      get = req.method === 'GET',
      del = req.method === 'DELETE'
    if (!get) {
      sameOrigin(req)
      if (del) check(['account', 'bookmarks', 'collections'].includes(key), 405)
      check(req.headers.has('content-length'), 411)
      check(Number(req.headers.get('content-length')) <= (key === 'contributions' ? 3950000 : 50000), 413)
    }
    await limit(req, get ? 'public' : 'write', get ? 180 : 36)
    const params = Object.fromEntries(req.nextUrl.searchParams.entries())
    const q = z
      .string()
      .trim()
      .max(100)
      .parse(params.q || '')
    const page = z.coerce
      .number()
      .int()
      .positive()
      .max(10000)
      .parse(params.page || 1)
    const size = z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .parse(params.size || 24)
    function paged<T>(items: T[]) {
      return { total: items.length, page, items: items.slice((page - 1) * size, page * size) }
    }
    if (get && (key === 'auth/google' || key === 'auth/callback/google'))
      return await google(req, key.includes('callback'))
    if (!get && key === 'auth/email') return await emailAuth(req)
    if (
      get &&
      [
        'catalog',
        'search',
        'locations',
        'districts',
        'upazilas',
        'places',
        'records',
        'photos',
        'videos',
        'maps',
        'events',
        'satellite',
        'sources',
        'pairs',
        'nearby',
      ].includes(key)
    ) {
      const data = await catalog()
      if (key === 'catalog')
        return NextResponse.json(data, {
          headers: { 'Cache-Control': 'private, max-age=0, must-revalidate' },
        })
      if (key === 'sources')
        return json(
          data.sources.map((s) => ({
            ...s,
            enabled: s.enabled && !process.env.DISABLED_ARCHIVES?.split(',').includes(s.id),
          })),
        )
      if (key === 'pairs') return json(data.pairs)
      if (key === 'nearby') {
        const lat = z.coerce.number().min(20).max(27).parse(params.lat),
          lng = z.coerce.number().min(88).max(93).parse(params.lng)
        const items = await (
          await db()
        )
          .collection('Locations')
          .find(
            {
              status: 'published',
              point: { $near: { $geometry: { type: 'Point', coordinates: [lng, lat] } } },
            },
            { projection: { _id: 0 } },
          )
          .limit(size)
          .toArray()
        return json({ items })
      }
      const place =
        typeof params.place === 'string' ? data.places.find((x) => x.id === params.place) : undefined
      if (params.place) check(place, 404, 'Unknown place')
      const hits = resolve(q, data.places)
      if (['locations', 'districts', 'upazilas', 'places'].includes(key))
        return json(
          paged(
            (q ? hits.map((x) => ({ ...x.p, approximate: x.score === 4 })) : data.places).filter(
              (p) =>
                (key === 'locations' || p.kind + 's' === key) &&
                (!params.division || p.division === params.division) &&
                (!params.district || p.district === params.district),
            ),
          ),
        )
      const local = matches(data.records, data.places, q).filter((r) => !place || belongs(r, place))
      let items: Entry[] = [],
        failed: string[] = []
      if (key === 'search' && q.length >= 2 && params.external !== 'false') {
        await limit(req, 'discover', 25)
        const found = await discover(hits[0]?.score <= 1 ? hits[0].p.name : q, data.sources)
        items = found.items
        failed = found.failed
      }
      const type =
        (
          {
            photos: 'photo',
            videos: 'video',
            maps: 'map',
            events: 'event',
            satellite: 'satellite',
          } as Record<string, string>
        )[key] || params.type
      const merged = filterEntries(unique([...local, ...items]), { ...params, type }).sort(
        (a, b) => Number(b.verified) - Number(a.verified),
      )
      const results =
        key === 'search' && params.externalOnly === '1' ? merged.filter((r) => !r.place) : merged
      return json({ ...paged(results), locations: hits.slice(0, 10), failed, offline: data.offline })
    }
    if (key === 'complaints' && !get) {
      await limit(req, 'reports', 5)
      const value = complaint.parse(await req.json())
      await (
        await db()
      )
        .collection('Complaints')
        .insertOne({ ...value, id: crypto.randomUUID(), created: new Date(), status: 'pending' })
      return json({ ok: true }, 201)
    }
    const me = await user(req)
    if (key === 'account' && get) {
      const bookmarks = me
        ? await (await db()).collection('Bookmarks').distinct('record', { user: me.id })
        : []
      return json({ user: me, bookmarks, ...flags() })
    }
    if (key === 'history' && !get) {
      const { query } = z.object({ query: z.string().trim().max(100) }).parse(await req.json())
      if (process.env.MONGODB_URI) {
        const d = await db()
        if (me)
          await d.collection('Users').updateOne(
            { id: me.id },
            {
              $set: {
                history: query ? [query, ...me.history.filter((s) => s !== query)].slice(0, 15) : [],
              },
            },
          )
        const hit = query && resolve(query, (await catalog()).places)[0]
        if (hit && hit.score < 2)
          await d
            .collection('SearchCounts')
            .updateOne({ id: hit.p.id }, { $inc: { count: 1 } }, { upsert: true })
      }
      return json({ ok: true })
    }
    check(me, 401, 'Sign in required')
    const d = await db()
    if (key === 'admin') {
      check(me.role === 'admin', 403, 'Admin only')
      return json(get ? await adminView() : await moderate(await req.json(), me))
    }
    if (key === 'auth/logout' && !get) return await logout(req)
    if (key === 'account' && del) {
      check((await req.json()).confirmation === 'DELETE')
      for (const n of ['Bookmarks', 'Sessions', 'UserCollections'])
        await d.collection(n).deleteMany({ user: me.id })
      await d.collection('Contributions').updateMany({ user: me.id }, { $unset: { user: '' } })
      await d.collection('Users').deleteOne({ id: me.id })
      return await logout(req)
    }
    if (key === 'account' && !get) {
      await d
        .collection('Users')
        .updateOne({ id: me.id }, { $set: { name: text.max(50).parse((await req.json()).name) } })
      return json({ ok: true })
    }
    if (key === 'contributions') {
      if (get)
        return json(
          await d
            .collection('Contributions')
            .find({ user: me.id }, { projection: { _id: 0, fingerprint: 0 } })
            .sort({ created: -1 })
            .limit(100)
            .toArray(),
        )
      return json(await contribute(req, me), 201)
    }
    if (key === 'bookmarks' || key === 'collections') {
      const store = d.collection(key === 'bookmarks' ? 'Bookmarks' : 'UserCollections')
      if (get)
        return json(
          await store
            .find({ user: me.id }, { projection: { _id: 0 } })
            .limit(500)
            .toArray(),
        )
      const body = await req.json()
      const item =
        key === 'bookmarks'
          ? { id: me.id + '-' + id.parse(body.record), record: id.parse(body.record) }
          : {
              id: id.parse(body.id || crypto.randomUUID()),
              name: text.parse(body.name),
              records: z.array(id).max(500).parse(body.records),
            }
      const where = { user: me.id, id: item.id }
      if (del) await store.deleteOne(where)
      else
        await store.updateOne(
          where,
          { $set: item, $setOnInsert: { created: new Date() } },
          { upsert: true },
        )
      return json({ ok: true })
    }
    return json({ error: 'Unknown route' }, 404)
  } catch (e) {
    if (e instanceof Issue) return json({ error: e.message }, e.status)
    if (e instanceof z.ZodError || e instanceof SyntaxError) return json({ error: 'Invalid input' }, 400)
    if ((e as { code: number }).code === 11000) return json({ error: 'Duplicate record' }, 409)
    return json({ error: 'Service unavailable' }, 503)
  }
}
export { handler as GET, handler as POST, handler as DELETE }
