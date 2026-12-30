import type { Entry } from '@/types'
export interface SatelliteProvider {
  name: string
  scenes: (records: Entry[]) => Entry[][]
}
// Treat acquisition coverage and footprint as data. Never align unrelated sheets.
export const catalogScenes: SatelliteProvider = {
  name: 'Preprocessed scenes',
  scenes(records) {
    const groups = new Map<string, Entry[]>()
    for (const r of records) {
      if (r.type !== 'satellite' || !r.verified || !r.image || !r.bounds || !r.date || r.warning) continue
      const key = JSON.stringify([r.bounds, r.source, r.resolution])
      const group = groups.get(key) || []
      if (!group.some((x) => x.date === r.date)) group.push(r)
      groups.set(key, group)
    }
    return Array.from(groups.values())
      .map((list) => list.sort((a, b) => a.date!.localeCompare(b.date!)))
      .filter((list) => list.length >= 2)
  },
}
export function worldview(lat: number, lng: number) {
  const box = [lng - 0.65, lat - 0.55, lng + 0.65, lat + 0.55].map((x) => x.toFixed(3))
  return 'https://worldview.earthdata.nasa.gov/?v=' + box.join(',')
}
