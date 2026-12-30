import type { Entry, Place } from '@/types'
import { belongs, eras } from '@/data/catalog'
export function norm(s: string) {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200B-\u200D]/g, '')
    .replace(/[^\p{L}\p{N}\p{M}]/gu, '')
}
export function distance(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++)
      row.push(Math.min(row[j - 1] + 1, prev[j] + 1, prev[j - 1] + Number(b[j - 1] !== a[i - 1])))
    prev = row
  }
  return prev[b.length]
}
export function resolve(q: string, places: Place[]) {
  const query = norm(q)
  if (!query) return []
  const transliterate = (s: string) =>
    s
      .replace(/ph/g, 'f')
      .replace(/sh/g, 's')
      .replace(/ee/g, 'i')
      .replace(/oo/g, 'u')
      .replace(/aa/g, 'a')
      .replace(/chh/g, 'ch')
      .replace(/z/g, 'j')
  const latin = transliterate(query)
  return places
    .map((p) => {
      const labels = [p.name, p.bn, ...(p.aliases || [])].filter(Boolean).map(norm)
      const score = Math.min(
        ...labels.map((x, i) =>
          x === query
            ? i < 2
              ? 0
              : 1
            : x.startsWith(query)
              ? 2
              : x.includes(query)
                ? 3
                : query.length >= 3 && transliterate(x) === latin
                  ? 4
                  : query.length >= 4 &&
                      Math.abs(x.length - query.length) <= 2 &&
                      distance(query, x) <= Math.min(2, Math.floor(query.length / 3))
                    ? 4
                    : 10,
        ),
      )
      return { p, score }
    })
    .filter((x) => x.score < 10)
    .sort((a, b) => a.score - b.score || a.p.name.length - b.p.name.length)
}
export const mediaLabels = {
  photo: ['Photographs', 'আলোকচিত্র'],
  video: ['Videos', 'ভিডিও'],
  event: ['Events', 'ঘটনা'],
  map: ['Maps', 'মানচিত্র'],
  memory: ['Memories', 'স্মৃতি'],
  document: ['Documents', 'দলিল'],
  satellite: ['Satellite', 'উপগ্রহ'],
}
export function matches(items: Entry[], places: Place[], q: string) {
  if (!norm(q)) return items
  const hits = resolve(q, places)
    .filter((x) => x.score < 4)
    .slice(0, 25)
  return items.filter(
    (r) =>
      hits.some((x) => belongs(r, x.p)) ||
      [r.title, r.bn, r.description, r.bodyBn, r.creator, r.source, ...(r.tags || [])].some(
        (s) => s && norm(s).includes(norm(q)),
      ),
  )
}
export function filterEntries(items: Entry[], options: Record<string, string>) {
  const { type, district, era, source, verified, license, from, to } = options
  const span = eras.find((e) => e[0] === era)
  return items.filter(
    (r) =>
      (!type ||
        type === r.type ||
        (type === 'historical' && r.type === 'photo' && r.year && r.year < 2000) ||
        (type === 'modern' && r.type === 'photo' && r.year && r.year >= 2000) ||
        (type === 'community' && r.contributor)) &&
      (!district || r.district === district) &&
      (!span || (r.year && r.year >= span[2] && r.year <= span[3])) &&
      (!from || (r.year && r.year >= Number(from))) &&
      (!to || (r.year && r.year <= Number(to))) &&
      (!source || r.source === source) &&
      (!license || r.license === license) &&
      (verified !== 'true' || r.verified),
  )
}
export function unique(records: Entry[]) {
  const seen = new Set<string>()
  return records.filter((r) => {
    const key =
      r.type === 'event'
        ? r.id
        : r.sourceId
          ? r.source + '-' + r.sourceId
          : r.url?.split('?utm_')[0] || r.id
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
