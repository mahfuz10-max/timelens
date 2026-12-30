'use client'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useInteractive, useSteps, step } from '@/hooks/steps'
import { ArrowUpRight, ArrowRight, LocateFixed } from 'lucide-react'
import { useSite } from '@/hooks/site'
import { SearchBox } from './search'
import { districtNames, href } from '@/data/places'
import { belongs, nearby } from '@/data/catalog'
import { mediaLabels } from '@/lib/search'
import type { Place } from '@/types'
export const Atlas = dynamic(() => import('./atlas'), {
  ssr: false,
  loading: () => <div className="loading" />,
})
export function Empty({ p }: { p?: Place }) {
  const { t, data } = useSite()
  return (
    <div className="notice stack">
      <p>
        {t(
          'We haven’t found verified historical records for this location yet. Help preserve its history by contributing an authentic photo, document or memory.',
          'এখানে এখনও যাচাইকৃত ঐতিহাসিক নথি পাওয়া যায়নি। আপনার ছবি, দলিল বা স্মৃতি দিয়ে ইতিহাস সংরক্ষণে সাহায্য করুন।',
        )}
      </p>
      <div className="row">
        <Link className="btn" href={'/contribute?place=' + (p?.id || '')}>
          {t('Contribute content', 'অবদান রাখুন')}
        </Link>
        <Link href={'/explore?place=' + (p ? nearby(p, data.places)[0]?.id : '')}>
          {t('Search nearby', 'কাছাকাছি খুঁজুন')}
        </Link>
        <Link href="/satellite">{t('Satellite imagery', 'উপগ্রহ চিত্র')}</Link>
        <Link href="/maps">{t('Regional maps', 'আঞ্চলিক মানচিত্র')}</Link>
        <Link href="/sources">{t('Sources', 'উৎস')}</Link>
      </div>
    </div>
  )
}
export function Explorer({ home = false, initial = '' }: { home?: boolean; initial?: string }) {
  const { data, label, t, bn } = useSite()
  const interactive = useInteractive()
  const search = useSteps(new URLSearchParams({ place: initial }).toString())
  const id = search.get('place') || ''
  const division = search.get('division') || ''
  const focus = !search.has('overview')
  const selected = data.places.find((p) => p.id === id)
  const p = selected || data.places.find((p) => p.id === 'dhaka')!
  const records = data.records.filter((r) => belongs(r, p)),
    n = records.filter((r) => r.verified).length
  const pick = (q?: Place) => {
    step({ place: q?.id || '', division: q?.division || '', overview: null })
  }
  const opts = (list: Place[]) =>
    list.map((x) => (
      <option key={x.id} value={x.id}>
        {label(x)}
      </option>
    ))
  const find = (id: string) => data.places.find((p) => p.id === id)
  const areas = data.places.filter((a) => a.kind === 'upazila' && a.district === p.district)
  const sights = data.places.filter((a) => a.kind === 'place' && a.district === p.district)
  const photos = records.filter((r) => r.image && !r.warning && r.verified && r.type === 'photo')
  const preview =
    photos.find((r) => r.year && r.year < 2000) ||
    photos[0] ||
    records.find((r) => r.type === 'video' && r.image && !r.warning && r.verified)
  const divisions = [
    'Barishal',
    'Chattogram',
    'Dhaka',
    'Khulna',
    'Mymensingh',
    'Rajshahi',
    'Rangpur',
    'Sylhet',
  ]
  return (
    <section id="explore" className="section wrap">
      <div className="sectionHead">
        <div>
          <div className="kicker">{t('Geographic explorer', 'ভৌগোলিক অনুসন্ধান')}</div>
          <h2>
            {t('Explore ', 'ঘুরে দেখুন ')}
            <em>{t('Bangladesh', 'বাংলাদেশ')}</em>
          </h2>
        </div>
        <SearchBox choose={pick} />
      </div>
      <div className="mapGrid">
        <div className="mapFrame">
          <Atlas selected={focus ? selected : undefined} onPick={pick} />
          <button className="resetMap" onClick={() => pick()}>
            <LocateFixed size={16} /> {t('All districts', 'সব জেলা')}
          </button>
          <div className="legend">
            {[
              t('No records', 'নথি নেই'),
              t('Limited', 'সীমিত'),
              t('4+ verified', '৪+ যাচাইকৃত'),
              t('Unverified', 'যাচাই বাকি'),
            ].map((s, i) => (
              <span key={s}>
                <i style={{ background: ['#dad5c2', '#cb997d', '#aa6b58', '#d9b65c'][i] }} />
                {s}
              </span>
            ))}
          </div>
        </div>
        <aside className="mapInfo stack">
          <fieldset className="filters" disabled={!interactive}>
            <select
              aria-label="Division"
              value={division || selected?.division || ''}
              onChange={(e) => {
                const v = e.target.value
                step({
                  division: v,
                  place: districtNames.find((p) => p.division === v)?.id || '',
                  overview: v ? '1' : null,
                })
              }}
            >
              <option value="">{t('Division', 'বিভাগ')}</option>
              {divisions.map((d, i) => (
                <option key={d} value={d}>
                  {bn
                    ? ['বরিশাল', 'চট্টগ্রাম', 'ঢাকা', 'খুলনা', 'ময়মনসিংহ', 'রাজশাহী', 'রংপুর', 'সিলেট'][i]
                    : d}
                </option>
              ))}
            </select>
            <select
              aria-label="District"
              value={selected?.district || ''}
              onChange={(e) => pick(find(e.target.value))}
            >
              <option value="">{t('District', 'জেলা')}</option>
              {opts(districtNames.filter((a) => !division || a.division === division))}
            </select>
            <select
              aria-label="Upazila"
              value={p.kind === 'upazila' ? p.id : p.upazila || ''}
              onChange={(e) => pick(find(e.target.value || p.district))}
            >
              <option value="">{t('Upazila / city', 'উপজেলা / শহর')}</option>
              {opts(areas)}
            </select>
            {sights.length > 0 && (
              <select
                aria-label="Landmark"
                value={p.kind === 'place' ? p.id : ''}
                onChange={(e) => pick(find(e.target.value || p.district))}
              >
                <option value="">{t('Landmark', 'দর্শনীয় স্থান')}</option>
                {opts(sights)}
              </select>
            )}
          </fieldset>
          {preview && !preview.warning && (
            <Link href={href(p)}>
              <img className="mapPhoto" loading="lazy" src={preview.image} alt={preview.title} />
            </Link>
          )}
          <div>
            <small>
              {p.division} · {n} {t('verified records', 'যাচাইকৃত নথি')}
            </small>
            <h3 className="serif">{label(p)}</h3>
          </div>
          {records.length ? (
            <div className="row types">
              {Array.from(new Set(records.map((r) => r.type))).map((k) => (
                <Link key={k} href={'/archive?place=' + p.id + '&type=' + k}>
                  {mediaLabels[k][bn ? 1 : 0]} ({records.filter((r) => r.type === k).length})
                </Link>
              ))}
            </div>
          ) : (
            <p>
              {t(
                'No verified records yet. Search external collections or contribute a memory.',
                'এখনও নথি নেই। বাইরের সংগ্রহে খুঁজুন বা স্মৃতি যোগ করুন।',
              )}
            </p>
          )}
          <div className="row">
            <Link className="btn" href={href(p)}>
              {t('Explore location', 'স্থানটি দেখুন')}
              <ArrowUpRight size={18} />
            </Link>
            <Link className="textlink" href={'/search?q=' + encodeURIComponent(p.name)}>
              {t('Search archives', 'আর্কাইভ খুঁজুন')}
              <ArrowRight size={16} />
            </Link>
          </div>
        </aside>
      </div>
      {home && (
        <Link className="textlink mt-6" href="/explore">
          {t('Explore Bangladesh', 'বাংলাদেশ ঘুরে দেখুন')} <ArrowRight size={17} />
        </Link>
      )}
    </section>
  )
}
