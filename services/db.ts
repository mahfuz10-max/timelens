import { MongoClient, type Db } from 'mongodb'
import { library } from '@/data/catalog'
import type { Catalog, Entry, Place } from '@/types'
import { tables } from '@/models/schema'
type Shared = typeof globalThis & { tlMongo?: Promise<MongoClient> }
export async function db() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('Database not configured')
  const g = globalThis as Shared
  g.tlMongo ??= new MongoClient(uri, {
    maxPoolSize: 8,
    maxIdleTimeMS: 30000,
    serverSelectionTimeoutMS: 3000,
    socketTimeoutMS: 7000,
  })
    .connect()
    .catch((e) => {
      g.tlMongo = undefined
      throw e
    })
  return (await g.tlMongo).db(process.env.MONGODB_DB || 'timelens')
}
export const tableFor = (r: Entry) =>
  (
    ({ event: 'HistoricalEvents', map: 'HistoricalMaps', satellite: 'SatelliteImagery' }) as Record<
      string,
      string
    >
  )[r.type] || 'ArchiveRecords'
export function point(p: { lat?: number; lng?: number }) {
  return p.lat && p.lng ? { point: { type: 'Point', coordinates: [p.lng, p.lat] } } : {}
}
export async function initialize(d: Db) {
  for (const name of tables) {
    const c = d.collection(name)
    await c.createIndex({ id: 1 }, { unique: true })
    if (['Sessions', 'Codes', 'SearchCache', 'RateLimits'].includes(name))
      await c.createIndex({ expires: 1 }, { expireAfterSeconds: 0 })
    if (
      ['Locations', 'HistoricalMaps', 'SatelliteImagery', 'ArchiveRecords', 'HistoricalEvents'].includes(
        name,
      )
    ) {
      await c.createIndex({ point: '2dsphere' })
      await c.createIndex({ district: 1, place: 1, year: 1 })
      await c.createIndex(
        { title: 'text', name: 'text', bn: 'text', aliases: 'text', description: 'text', tags: 'text' },
        { default_language: 'none' },
      )
      await c.createIndex(
        { source: 1, sourceId: 1 },
        { unique: true, partialFilterExpression: { sourceId: { $type: 'string' } } },
      )
    }
  }
  await d.collection('Users').createIndex({ email: 1 }, { unique: true })
  await d.collection('Contributions').createIndex({ fingerprint: 1 }, { unique: true })
  await d.collection('Bookmarks').createIndex({ user: 1, record: 1 }, { unique: true })
  for (const name of ['Contributions', 'UserCollections', 'Sessions'])
    await d.collection(name).createIndex({ user: 1, created: -1 })
}
export async function seed(d: Db) {
  await initialize(d)
  for (const [name, docs] of Object.entries({
    Locations: library.places,
    ArchiveSources: library.sources,
    BeforeAfterPairs: library.pairs,
    MediaAssets: library.records
      .filter((r) => r.image)
      .map((r) => ({ id: r.id, record: r.id, url: r.image, license: r.license })),
    ...Object.fromEntries(
      ['ArchiveRecords', 'HistoricalEvents', 'HistoricalMaps', 'SatelliteImagery'].map((k) => [
        k,
        library.records.filter((r) => tableFor(r) === k),
      ]),
    ),
    SiteSettings: [{ id: 'catalog', version: 1 }],
  })) {
    const now = new Date().toISOString()
    await d.collection(name).bulkWrite(
      docs.map((x: { id: string }) => ({
        updateOne: {
          filter: { id: x.id },
          update: {
            $setOnInsert: { ...x, ...point(x as Place), status: 'published', added: now, updated: now },
          },
          upsert: true,
        },
      })),
    )
  }
}
export async function catalog(): Promise<Catalog> {
  if (!process.env.MONGODB_URI) return library
  try {
    const d = await db()
    const load = async <T extends { id: string }>(name: string, base: T[]) => {
      const list = await d
        .collection(name)
        .find({}, { projection: { _id: 0, point: 0 } })
        .limit(5000)
        .toArray()
      const values = new Map(base.map((x) => [x.id, x]))
      for (const doc of list) {
        if (doc.status === 'published') values.set(doc.id, doc as unknown as T)
        else values.delete(doc.id)
      }
      return [...values.values()]
    }
    const [places, sources, pairs, ...sets] = await Promise.all([
      load('Locations', library.places),
      load('ArchiveSources', library.sources),
      load('BeforeAfterPairs', library.pairs),
      ...['ArchiveRecords', 'HistoricalEvents', 'HistoricalMaps', 'SatelliteImagery'].map((k) =>
        load(
          k,
          library.records.filter((r) => tableFor(r) === k),
        ),
      ),
    ])
    const records = sets.flat()
    return {
      places,
      sources,
      pairs: pairs.filter((p) =>
        [p.before, p.after].every((id) =>
          records.some((r) => r.id === id && r.verified && r.image && !r.warning && r.type === 'photo'),
        ),
      ),
      records,
    }
  } catch {
    return { ...library, offline: true }
  }
}
