import { catalog } from '@/services/db'
import { href } from '@/data/places'
export const dynamic = 'force-dynamic'
export default async function sitemap() {
  const { places, records } = await catalog()
  return [
    '',
    'explore',
    'timeline',
    'maps',
    'satellite',
    'photos',
    'videos',
    'archive',
    'about',
    'contribute',
    'compare',
    'privacy',
    'terms',
    'contact',
    'sources',
    ...places.map((p) => href(p).slice(1)),
    ...records.map((r) => 'record/' + r.id),
  ].map((path) => ({
    url: new URL('/' + path, process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').href,
  }))
}
