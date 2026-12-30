import { z } from 'zod'
export const id = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/)
export const text = z.string().trim().min(1).max(220)
export const long = z.string().trim().max(4000)
export const link = z.url({ protocol: /^https$/ }).max(2048)
const image = z.union([
  z.string().regex(/^\/images\/[\w.-]+$/),
  link.refine((u) =>
    [
      'res.cloudinary.com',
      'upload.wikimedia.org',
      'thumb.wikimedia.org',
      'i.ytimg.com',
      'gibs.earthdata.nasa.gov',
    ].includes(new URL(u).hostname),
  ),
])
export const bounds = z
  .tuple([
    z.number().min(-180).max(180),
    z.number().min(-90).max(90),
    z.number().min(-180).max(180),
    z.number().min(-90).max(90),
  ])
  .refine(([w, s, e, n]) => w < e && s < n)
const lat = z.number().min(20).max(27),
  lng = z.number().min(88).max(93)
export const locationSchema = z.object({
  id,
  name: text,
  bn: text,
  kind: z.enum(['district', 'upazila', 'place']),
  district: id,
  division: text,
  lat,
  lng,
  upazila: id.optional(),
  aliases: z.array(text).max(24).optional(),
  intro: long.optional(),
  introBn: long.optional(),
  source: link.optional(),
})
export const record = z.object({
  id,
  title: text,
  bn: long.optional(),
  description: long.optional(),
  bodyBn: long.optional(),
  type: z.enum(['photo', 'document', 'memory', 'event', 'map', 'video', 'satellite']),
  place: id,
  district: id.optional(),
  upazila: id.optional(),
  provenance: link.refine((url) => new URL(url).hostname === 'www.facebook.com').optional(),
  creator: long.optional(),
  source: text,
  url: link.or(z.literal('')),
  image: image.optional(),
  thumbnail: image.optional(),
  media: link.optional(),
  date: text.optional(),
  year: z.number().int().min(-3000).max(new Date().getFullYear()).optional(),
  precision: z.enum(['exact', 'approximate', 'year', 'decade', 'unknown']).optional(),
  published: text.optional(),
  period: text.optional(),
  accuracy: text.optional(),
  lat: lat.optional(),
  lng: lng.optional(),
  license: text.optional(),
  licenseUrl: link.optional(),
  copyright: text.optional(),
  attribution: long.optional(),
  verified: z.boolean(),
  confidence: text.optional(),
  contributor: text.optional(),
  tags: z.array(text).max(25).optional(),
  warning: long.optional(),
  duration: text.optional(),
  resolution: text.optional(),
  bounds: bounds.optional(),
  download: z.boolean().optional(),
  sourceId: text.optional(),
})
export const pair = z.object({
  id,
  before: id,
  after: id,
  aligned: z.boolean(),
  name: text.optional(),
  bn: text.optional(),
  description: long.optional(),
  bodyBn: long.optional(),
})
export const source = z.object({
  id,
  name: text,
  url: link,
  enabled: z.boolean(),
  mode: z.enum(['link', 'api']),
})
export const submission = z.object({
  type: z.enum(['photo', 'modern', 'map', 'document', 'video', 'memory', 'correction']),
  title: text,
  description: long.min(5),
  district: id,
  upazila: z.string().max(90),
  location: z.string().max(180),
  date: z.string().max(80),
  creator: z.string().max(200),
  source: z.union([link, z.literal('')]),
  rights: text,
  permission: long.min(4),
  related: long,
  consent: z.literal('yes'),
  lat: lat.optional(),
  lng: lng.optional(),
})
export const complaint = z.object({ name: text, email: z.email(), record: text, reason: long.min(10) })
export const tables = [
  'Users',
  'Locations',
  'ArchiveRecords',
  'MediaAssets',
  'HistoricalEvents',
  'BeforeAfterPairs',
  'HistoricalMaps',
  'SatelliteImagery',
  'ArchiveSources',
  'Contributions',
  'Bookmarks',
  'UserCollections',
  'SearchCache',
  'ModerationLogs',
  'SiteSettings',
  'Sessions',
  'Codes',
  'Complaints',
  'RateLimits',
  'SearchCounts',
] as const
