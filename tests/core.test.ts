import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { library, belongs } from '../data/catalog'
import { areas, places } from '../data/places'
import { matches, resolve, filterEntries, unique } from '../lib/search'
import { discover } from '../adapters/archive'
import { submission, record, locationSchema, pair } from '../models/schema'
test('Bengali Unicode and colonial aliases resolve to the expected place', () => {
  for (const [q, id] of Object.entries({
    কুষ্টিয়া: 'kushtia',
    কুমারখালী: 'kumarkhali',
    'শিলাইদহ কুঠিবাড়ি': 'shilaidaha-kuthibari',
    Dacca: 'dhaka',
    Jessore: 'jashore',
    Chittagong: 'chattogram',
    'Cox’s Bazar': 'coxs-bazar',
  }))
    assert.equal(resolve(q, places)[0].p.id, id)
  assert.equal(resolve('Kushtai', places)[0].score, 4)
  assert.equal(matches(library.records, places, 'Kushtai').length, 0)
  assert.ok(matches(library.records, places, 'কুষ্টিয়া').some((r) => r.id === 'ky15'))
})
test('boundaries exist for 64 districts and all lower-level selections', () => {
  assert.equal(new Set(places.map((x) => x.id)).size, places.length)
  for (const p of places) locationSchema.parse(p)
  const districts = areas.filter((p) => p.kind === 'district')
  assert.equal(districts.length, 64)
  for (const key of ['districts', ...districts.map((d) => d.id)]) {
    const geo = JSON.parse(readFileSync('public/geo/' + key + '.json', 'utf8'))
    const expected = areas.filter((p) =>
      key === 'districts' ? p.kind === 'district' : p.kind === 'upazila' && p.district === key,
    )
    assert.equal(geo.features.length, expected.length)
    for (const f of geo.features) assert.ok(expected.some((p) => p.id === f.properties.id))
  }
})
test('records, media files, rights and comparison locations', () => {
  for (const r of library.records) {
    record.parse(r)
    assert.ok(r.place === 'bangladesh' || places.find((p) => p.id === r.place), r.id)
    if (r.image) {
      assert.ok(existsSync('public' + r.image))
      assert.ok(r.license && r.url)
    }
  }
  assert.ok(library.pairs.length >= 14)
  assert.equal(new Set(library.pairs.map((p) => p.id)).size, library.pairs.length)
  assert.equal(new Set(library.pairs.map((p) => p.before + '/' + p.after)).size, library.pairs.length)
  for (const p of library.pairs) {
    assert.deepEqual(pair.parse(p), p)
    const a = library.records.find((x) => x.id === p.before)!,
      b = library.records.find((x) => x.id === p.after)!
    assert.ok(a.image && b.image && a.type === 'photo' && b.type === 'photo')
    assert.equal(a.place, b.place)
    assert.ok(a.verified && b.verified && a.year! < b.year!)
  }
  assert.equal(unique([...library.records, ...library.records]).length, library.records.length)
  assert.ok(
    filterEntries(library.records, { type: 'photo', to: '1920' }).every(
      (r) => r.year! <= 1920 && r.type === 'photo',
    ),
  )
  assert.equal(
    library.records.filter((r) =>
      belongs(
        r,
        places.find((p) => p.id === 'feni')!,
      ),
    ).length,
    0,
  )
})
test('source failure is isolated and candidates stay unverified', async () => {
  const a = await discover('Dhaka', library.sources, [
    {
      id: 'commons',
      search: async () => {
        throw Error()
      },
    },
    { id: 'internet', search: async () => [...library.records.map((r) => ({ ...r, place: '' }))] },
  ])
  assert.deepEqual(a.failed, ['commons'])
  assert.ok(a.items.length > 0)
  assert.ok(a.items.every((x) => !x.verified))
})
test('validation rejects missing consent and unsafe URLs', () => {
  assert.equal(submission.safeParse({ type: 'memory' }).success, false)
  assert.equal(record.safeParse({ ...library.records[0], url: 'javascript:alert(1)' }).success, false)
})
test('historical coverage separates local previews, source listings, and films', () => {
  const historical = library.records.filter((r) => r.type === 'photo' && r.year! < 2000)
  assert.ok(historical.filter((r) => r.image).length >= 50)
  assert.ok(historical.some((r) => r.source === 'UWM Digital Collections' && !r.image && !r.download))
  assert.ok(library.records.filter((r) => r.type === 'video' && r.media).length >= 7)
  for (const id of ['jashore', 'bandarban', 'chattogram', 'sonargaon', 'sandwip', 'dohar', 'ishwardi']) {
    const place = places.find((p) => p.id === id)!
    assert.ok(
      historical.some((r) => belongs(r, place) && r.verified && r.image),
      id,
    )
  }
  for (const r of library.records) {
    if (r.provenance)
      assert.ok(
        r.source === 'Wikimedia Commons' &&
          r.provenance.startsWith('https://www.facebook.com/bd.old.photo.archive/'),
      )
    if (r.media) assert.ok(r.license && r.licenseUrl && r.image && r.type === 'video')
  }
})
