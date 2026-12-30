import { HistoryBar } from '@/components/history-bar'
import { cache } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { catalog } from '@/services/db'
import { Header } from '@/components/header'
import { Explorer } from '@/features/explorer'
import { Archive, RecordPage, PlacePage } from '@/features/archive'
import { Contribute, Profile } from '@/features/account'
import { Admin } from '@/features/admin'
import { Info } from '@/features/info'
import { Compare, Maps, Satellite } from '@/features/viewers'
import { Timeline } from '@/features/timeline'
import { belongs } from '@/data/catalog'
const titles: Record<string, string> = {
  explore: 'Explore Bangladesh',
  timeline: 'Historical timeline',
  archive: 'Archives',
  photos: 'Photo archive',
  videos: 'Video archive',
  compare: 'Then and now',
  maps: 'Historical maps',
  satellite: 'Satellite time machine',
  contribute: 'Community contributions',
  profile: 'My TimeLens',
  admin: 'Archive administration',
  about: 'About',
  privacy: 'Privacy',
  terms: 'Terms of use',
  sources: 'Sources and credits',
  contact: 'Contact and copyright',
  search: 'Search results',
}
type Props = {
  params: Promise<{ route: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}
const lookup = cache(catalog)
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { route } = await params
  const [page, id] = route
  const { places, records } = await lookup()
  const place = places.find((x) => x.id === id && x.kind === page)
  const entry = page === 'record' ? records.find((x) => x.id === id) : undefined
  const title = place ? place.name + ' · ' + place.bn : entry?.title || titles[page]
  const image =
    entry?.image || (place ? records.find((r) => belongs(r, place) && !r.warning && r.image)?.image : null)
  return {
    title,
    description: place?.intro || entry?.description,
    alternates: { canonical: '/' + route.join('/') },
    openGraph: { title, images: image && !entry?.warning ? [image] : [] },
    robots: { index: !['search', 'profile', 'admin'].includes(page) },
  }
}
export default async function Page({ params, searchParams }: Props) {
  const { route } = await params
  const [page, id] = route
  const query = await searchParams
  const get = (s: string) => (typeof query[s] === 'string' ? query[s].slice(0, 100) : '')
  const { records, places, pairs } = await lookup()
  const p = places.find((x) => x.id === id && x.kind === page),
    r = records.find((x) => x.id === id)
  function render() {
    if (route.length > 2) notFound()
    if (id) {
      if (p)
        return (
          <>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  '@context': 'https://schema.org',
                  '@type': 'Place',
                  name: p.name,
                  alternateName: p.bn,
                  geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng },
                }).replace(/</g, '\\u003c'),
              }}
            />
            <PlacePage p={p} />
          </>
        )
      if (page === 'record' && r) return <RecordPage r={r} />
      notFound()
    }
    switch (page) {
      case 'explore':
        return <Explorer initial={get('place')} />
      case 'timeline':
        return <Timeline />
      case 'satellite':
        return <Satellite place={get('place')} />
      case 'compare':
        return (
          <Compare
            pairs={[...pairs].sort((a, b) => Number(b.id === get('id')) - Number(a.id === get('id')))}
          />
        )
      case 'maps':
        return (
          <>
            <Maps />
            <Archive kind="map" />
          </>
        )
      case 'archive':
      case 'search':
      case 'photos':
      case 'videos':
        return (
          <Archive
            key={JSON.stringify(query)}
            q={get('q')}
            kind={page === 'photos' ? 'photo' : page === 'videos' ? 'video' : ''}
            initialType={get('type')}
            place={get('place')}
          />
        )
      case 'contribute':
        return <Contribute place={get('place')} record={get('record')} />
      case 'admin':
        return <Admin />
      case 'profile':
        return <Profile />
      case 'about':
      case 'contact':
      case 'terms':
      case 'privacy':
      case 'sources':
        return <Info page={page} record={get('record')} />
      default:
        notFound()
    }
  }
  return (
    <>
      <Header />
      <HistoryBar />
      <main>{render()}</main>
    </>
  )
}
