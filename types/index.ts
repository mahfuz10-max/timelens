export type Place = {
  id: string
  name: string
  bn: string
  kind: 'district' | 'upazila' | 'place'
  district: string
  upazila?: string
  division: string
  lat: number
  lng: number
  aliases?: string[]
  intro?: string
  introBn?: string
  source?: string
}
export type MediaType = 'photo' | 'video' | 'map' | 'document' | 'event' | 'memory' | 'satellite'
export interface Entry {
  id: string
  title: string
  bn?: string
  description?: string
  bodyBn?: string
  type: MediaType
  place: string
  district?: string
  upazila?: string
  provenance?: string
  creator?: string
  source: string
  url: string
  image?: string
  thumbnail?: string
  media?: string
  year?: number
  date?: string
  precision?: 'exact' | 'year' | 'approximate' | 'decade' | 'unknown'
  published?: string
  period?: string
  accuracy?: string
  lat?: number
  lng?: number
  license?: string
  licenseUrl?: string
  copyright?: string
  attribution?: string
  verified: boolean
  confidence?: string
  contributor?: string
  tags?: string[]
  added?: string
  updated?: string
  warning?: string
  duration?: string
  resolution?: string
  bounds?: [number, number, number, number]
  download?: boolean
  sourceId?: string
}
export type Pair = {
  id: string
  before: string
  after: string
  aligned: boolean
  name?: string
  bn?: string
  description?: string
  bodyBn?: string
}
export type Source = { id: string; name: string; url: string; mode: 'link' | 'api'; enabled: boolean }
export type Catalog = {
  places: Place[]
  records: Entry[]
  pairs: Pair[]
  sources: Source[]
  offline?: boolean
}
export type User = { id: string; name: string; email: string; role: 'admin' | 'member'; history: string[] }
export type Account = {
  user: User | null
  bookmarks: string[]
  email: boolean
  google: boolean
  uploads: boolean
  database: boolean
}
