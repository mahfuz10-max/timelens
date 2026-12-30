import { z } from 'zod'
import type { Entry, Source } from '@/types'
import { norm, unique } from '@/lib/search'
import { db } from '@/services/db'
import { createHash } from 'node:crypto'
type Candidate = Pick<Entry, 'id' | 'source' | 'url' | 'title' | 'type'> & Partial<Entry>
export interface ArchiveSource {
  id: string
  search: (query: string) => Promise<Candidate[]>
}
async function api(url: string, params: Record<string, string>) {
  const r = await fetch(url + '?' + new URLSearchParams(params), {
    headers: {
      'User-Agent': process.env.ARCHIVE_USER_AGENT || 'TimeLens/1.0 (Bangladesh cultural archive research)',
    },
    signal: AbortSignal.timeout(4800),
    redirect: 'error',
    cache: 'no-store',
  })
  if (!r.ok) throw Error('Source unavailable')
  const data = await r.json()
  if (data.error) throw Error(data.error.code || 'Source busy')
  return data
}
const plain = (s: string | undefined) =>
  s
    ?.replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .slice(0, 500)
const commons: ArchiveSource = {
  id: 'commons',
  async search(q) {
    const endpoint = 'https://commons.wikimedia.org/w/api.php'
    const base = {
      action: 'query',
      format: 'json',
      prop: 'imageinfo',
      iiprop: 'extmetadata|url|mime',
      iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|ImageDescription|DateTimeOriginal',
    }
    const json = await api(endpoint, {
      ...base,
      generator: 'search',
      gsrsearch: q + ' Bangladesh',
      gsrnamespace: '6',
      gsrlimit: '15',
    }).catch((error) => {
      if (error.message !== 'cirrussearch-too-busy-error') throw error
      // The category API can still serve known places while full-text search is busy.
      return api(endpoint, {
        ...base,
        generator: 'categorymembers',
        gcmtitle: 'Category:' + q,
        gcmtype: 'file',
        gcmlimit: '15',
      })
    })
    if (!json.query && json.continue === undefined && !json.batchcomplete && json.batchcomplete !== '')
      throw Error('Source unavailable')
    return z
      .array(
        z.object({
          title: z.string(),
          pageid: z.number(),
          imageinfo: z
            .array(
              z.object({
                descriptionurl: z.url(),
                mime: z.string(),
                extmetadata: z.record(z.string(), z.object({ value: z.string() })).optional(),
              }),
            )
            .optional(),
        }),
      )
      .parse(Object.values(json.query?.pages || {}))
      .map((p) => {
        const i = p.imageinfo?.[0],
          m = i?.extmetadata
        const title = p.title.slice(5)
        return {
          id: 'commons-' + p.pageid,
          sourceId: String(p.pageid),
          title,
          source: 'Wikimedia Commons',
          url: 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(p.title),
          creator: plain(m?.Artist?.value),
          license: plain(m?.LicenseShortName?.value),
          licenseUrl: m?.LicenseUrl?.value?.startsWith('https://') ? m.LicenseUrl.value : undefined,
          date: plain(m?.DateTimeOriginal?.value),
          description: plain(m?.ImageDescription?.value),
          type: i?.mime.startsWith('video')
            ? 'video'
            : /\bmap\b|মানচিত্র/i.test(title)
              ? 'map'
              : /pdf|djvu/.test(i?.mime || '')
                ? 'document'
                : 'photo',
        }
      })
  },
}
const internet: ArchiveSource = {
  id: 'internet',
  async search(q) {
    const json = await api('https://archive.org/advancedsearch.php', {
      q:
        '(title:"' +
        q +
        '" OR subject:"' +
        q +
        '") AND (Bangladesh OR Bengal OR Dacca OR "East Pakistan") AND mediatype:(movies OR texts OR image)',
      fl: 'title,identifier,mediatype,year,creator,licenseurl',
      output: 'json',
      rows: '15',
    })
    const rows = z
      .array(
        z.object({
          title: z.string(),
          identifier: z.string(),
          mediatype: z.string(),
          year: z.coerce.number().optional().catch(undefined),
          creator: z.unknown().optional(),
          licenseurl: z.unknown().optional(),
        }),
      )
      .parse(json.response.docs)
    return rows.map((r) => ({
      id: 'ia-' + r.identifier,
      title: r.title,
      type:
        r.mediatype === 'movies'
          ? 'video'
          : /\bmaps?\b/i.test(r.title)
            ? 'map'
            : r.mediatype === 'image'
              ? 'photo'
              : 'document',
      url: 'https://archive.org/details/' + encodeURIComponent(r.identifier),
      source: 'Internet Archive',
      creator: typeof r.creator === 'string' ? r.creator : undefined,
      published: r.year?.toString(),
      license: typeof r.licenseurl === 'string' ? r.licenseurl : undefined,
    }))
  },
}
const wikidata: ArchiveSource = {
  id: 'wikidata',
  async search(q) {
    const url = 'https://www.wikidata.org/w/api.php',
      lang = /[\u0980-\u09ff]/.test(q) ? 'bn' : 'en'
    const list = await api(url, {
      action: 'wbsearchentities',
      search: q,
      language: lang,
      format: 'json',
      limit: '6',
    })
    const ids = z
      .array(z.object({ id: z.string() }))
      .parse(list.search)
      .map((x) => x.id)
      .join('|')
    if (!ids) return []
    const data = await api(url, {
      action: 'wbgetentities',
      ids,
      props: 'labels|descriptions|aliases|claims',
      languages: 'en|bn',
      format: 'json',
    })
    const out: Candidate[] = []
    for (const key of ids.split('|')) {
      const e = data.entities[key]
      if (
        !e?.claims?.P17?.some(
          (c: { mainsnak: { datavalue?: { value: { id: string } } } }) =>
            c.mainsnak.datavalue?.value.id === 'Q902',
        )
      )
        continue
      const coords = e.claims.P625?.[0]?.mainsnak?.datavalue?.value
      const parent = e.claims.P131?.[0]?.mainsnak?.datavalue?.value?.id
      out.push({
        id: 'wd-' + key,
        source: 'Wikidata',
        url: 'https://www.wikidata.org/wiki/' + key,
        title: e.labels?.en?.value || e.labels?.bn?.value || key,
        bn: e.labels?.bn?.value,
        type: 'document',
        license: 'CC0',
        description: e.descriptions?.[lang]?.value || e.descriptions?.en?.value,
        lat: coords?.latitude,
        lng: coords?.longitude,
        tags: [...(e.aliases?.en || []), ...(e.aliases?.bn || [])]
          .map((a) => a.value)
          .concat(parent ? [parent] : []),
      })
    }
    return out
  },
}
export const adapters = [commons, internet, wikidata]
export function normalizeCandidate(r: Candidate, q: string): Entry | null {
  if (![r.title, r.bn, r.description, ...(r.tags || [])].some((s) => s && norm(s).includes(norm(q))))
    return null
  const year = r.date?.match(/^(\d{4})(?:-|$)/)?.[1]
  return {
    ...r,
    verified: false,
    place: '',
    confidence: 'Candidate only',
    year: year ? Number(year) : undefined,
    precision: year ? 'year' : 'unknown',
  }
}
type Discovered = { items: Entry[]; failed: string[] }
const cache = new Map<string, { expires: number; value: Discovered }>()
export async function discover(raw: string, sources: Source[], providers = adapters) {
  const q = raw
    .replace(/[^\p{N}\p{L}\p{M} '-]/gu, ' ')
    .trim()
    .slice(0, 100)
  const enabled = providers.filter(
    (a) =>
      sources.some((s) => a.id === s.id && s.enabled && s.mode === 'api') &&
      !process.env.DISABLED_ARCHIVES?.split(',').includes(a.id),
  )
  const id = createHash('sha256')
    .update(norm(q) + enabled.map((s) => s.id).join())
    .digest('hex')
  if (q.length < 2) return { items: [], failed: [] }
  const cached = cache.get(id)
  if (cached && cached.expires > Date.now()) return cached.value
  const d = process.env.MONGODB_URI ? await db().catch(() => null) : null
  const hit = await d?.collection('SearchCache').findOne({ id, expires: { $gt: new Date() } })
  if (hit) return hit.value as { items: Entry[]; failed: string[] }
  const all = await Promise.allSettled(enabled.map((a) => a.search(q)))
  const failed = enabled.filter((_, i) => all[i].status === 'rejected').map((a) => a.id)
  const items = unique(
    all
      .flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
      .map((r) => normalizeCandidate(r, q))
      .filter((r): r is Entry => !!r),
  )
  const value = { items, failed }
  if (cache.size >= 100) cache.delete(cache.keys().next().value!)
  cache.set(id, { value, expires: Date.now() + (failed.length ? 60000 : 300000) })
  if (d && !failed.length)
    await d
      .collection('SearchCache')
      .updateOne({ id }, { $set: { value, expires: new Date(Date.now() + 86400000) } }, { upsert: true })
  return value
}
