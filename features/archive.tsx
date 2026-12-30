'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { step, useInteractive, useSteps, editStep, endEdit } from '@/hooks/steps'
import { useState, useEffect } from 'react'
import {
  Bookmark,
  Share2,
  Play,
  FileText,
  ArrowUpRight,
  ArrowRight,
  Download,
  Columns3,
  LayoutGrid,
} from 'lucide-react'
import type { Entry, Place } from '@/types'
import { useSite, request } from '@/hooks/site'
import { belongs, eras, nearby, yearText, cover } from '@/data/catalog'
import { districtNames, href } from '@/data/places'
import { matches, resolve, filterEntries, mediaLabels } from '@/lib/search'
import { Atlas, Empty } from './explorer'
import { Credit, Viewer, Compare } from './viewers'
import { SearchBox } from './search'
import { CollectionLinks } from './collection-links'
export function Save({ id }: { id: string }) {
  const { account, refresh, t, open, notify } = useSite()
  const saved = account.bookmarks.includes(id)
  return (
    <button
      className="round"
      title={saved ? t('Remove bookmark', 'সংরক্ষণ সরান') : t('Save', 'সংরক্ষণ')}
      aria-pressed={saved}
      onClick={async () => {
        if (!account.user) return open('login')
        try {
          await request('bookmarks', { record: id }, saved ? 'DELETE' : 'POST')
          refresh()
          notify(saved ? t('Bookmark removed', 'সরানো হয়েছে') : t('Saved to your profile', 'সংরক্ষিত হয়েছে'))
        } catch {
          notify(t('Could not save', 'সংরক্ষণ করা যায়নি'))
        }
      }}
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
function Share() {
  const { t, notify } = useSite()
  return (
    <button
      className="round"
      title={t('Share', 'শেয়ার')}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(location.href)
          notify(t('Link copied', 'লিংক কপি হয়েছে'))
        } catch {
          window.prompt(t('Copy this link', 'লিংক কপি করুন'), location.href)
        }
      }}
    >
      <Share2 />
    </button>
  )
}
export function Grid({ rows, masonry = false }: { rows: Entry[]; masonry?: boolean }) {
  const { t, bn, title } = useSite()
  return (
    <div className={masonry ? 'masonry' : 'gridlist'}>
      {rows.map((r) => {
        const candidate = !r.place
        const card = (
          <>
            {cover(r) && !r.warning ? (
              <div className="thumb">
                <img src={cover(r)} alt={title(r)} loading="lazy" />
                {r.type === 'video' && r.image && (
                  <i>
                    <Play size={20} fill="white" />
                  </i>
                )}
                {r.duration && <span>{r.duration}</span>}
              </div>
            ) : (
              <div className="entryMeta">
                {r.type === 'video' ? <Play size={17} /> : <FileText size={17} />}
                {r.warning
                  ? t('Content warning', 'সতর্কতা')
                  : candidate
                    ? t('External match', 'বাইরের সংগ্রহে মিল')
                    : r.type === 'event'
                      ? t('Timeline', 'সময়রেখা')
                      : t('At source', 'মূল উৎসে দেখুন')}
                {r.duration && ' · ' + r.duration}
              </div>
            )}
            <small>
              {yearText(r)} · {mediaLabels[r.type][bn ? 1 : 0]} ·{' '}
              {r.verified
                ? t('Verified', 'যাচাইকৃত')
                : candidate
                  ? t('Discovered', 'বাইরের সংগ্রহ')
                  : t('Unverified', 'যাচাই বাকি')}
            </small>
            <h4>
              {title(r)} {candidate ? '↗' : ''}
            </h4>
            <p className="muted">
              {r.source}
              {(candidate || !cover(r)) && r.creator ? ' · ' + r.creator : ''}
              {candidate && r.published ? ' · ' + t('Published', 'প্রকাশ') + ' ' + r.published : ''}
              {candidate && r.license ? ' · ' + r.license : ''}
            </p>
          </>
        )
        return (
          <article key={r.id} className={cover(r) && !r.warning ? 'entry' : 'entry citation'}>
            {candidate ? (
              <a href={r.url} target="_blank" rel="noreferrer">
                {card}
              </a>
            ) : (
              <>
                <Link href={'/record/' + r.id}>{card}</Link>
                <Save id={r.id} />
              </>
            )}
          </article>
        )
      })}
    </div>
  )
}
export function Archive({
  kind = '',
  q = '',
  initialType = '',
  place = '',
}: {
  kind?: string
  q?: string
  initialType?: string
  place?: string
}) {
  const { data, label, t, bn } = useSite()
  const interactive = useInteractive()
  const search = useSteps(new URLSearchParams({ type: initialType }).toString())
  const opts: Record<string, string> = Object.fromEntries(search)
  opts.type = kind || opts.type || ''
  const masonry = search.has('columns')
  const filter = (key: string, value: string) => step({ [key]: value, page: null })
  const [external, X] = useState<{ items: Entry[]; failed: string[] } | null>(null)
  const term = q || search.get('find') || ''
  useEffect(() => {
    if (!q) return
    let live = true
    request('history', { query: q }).catch(() => {})
    request('search?size=100&q=' + encodeURIComponent(q))
      .then((result) => {
        if (live) X({ items: result.items.filter((r: Entry) => !r.place), failed: result.failed })
      })
      .catch(() => {
        if (live) X({ items: [], failed: ['external archives'] })
      })
    return () => {
      live = false
    }
  }, [q])
  const p = data.places.find((x) => x.id === place)
  const hits = resolve(term, data.places)
  const local = matches(data.records, data.places, term).filter((r) => !p || belongs(r, p))
  const rows = filterEntries([...local, ...(term === q ? external?.items || [] : [])], opts)
  const page = Math.min(
    Math.max(1, Math.ceil(rows.length / 12)),
    Math.max(1, Math.trunc(Number(search.get('page'))) || 1),
  )
  if (kind === 'photo' || opts.type === 'historical') {
    const featured = ['fx0', 'ct0', 'rg5', 'ht1', 'ct6', 'ct1', 'ky38', 'ct4', 'da5']
    const rank = (id: string) => (featured.includes(id) ? featured.indexOf(id) : featured.length)
    rows.sort((a, b) => rank(a.id) - rank(b.id))
  }
  const filters = (key: string, name: string, list: string[][]) => (
    <select
      aria-label={name}
      value={opts[key] || ''}
      onChange={(e) => {
        filter(key, e.target.value)
      }}
    >
      <option value="">{name}</option>
      {list.map(([v, s]) => (
        <option key={v} value={v}>
          {s}
        </option>
      ))}
    </select>
  )
  const vals = (key: 'license' | 'source') =>
    Array.from(
      new Set(
        [...data.records, ...(external?.items || [])].map((r) => r[key]).filter((v): v is string => !!v),
      ),
    ).map((s) => [s, s])
  const typeList = [
    ...Object.entries(mediaLabels).map(([k, n]) => [k, n[bn ? 1 : 0]]),
    ['historical', t('Photos before 2000', '২০০০ এর আগের ছবি')],
    ['modern', t('Photos since 2000', '২০০০ থেকে ছবি')],
    ['community', t('Community', 'সম্প্রদায়')],
  ]
  const comparisons = data.pairs.filter((x) => local.some((r) => [x.before, x.after].includes(r.id)))
  return (
    <section className="section wrap stack">
      <div className="sectionHead">
        <div>
          <div className="kicker">
            {t('Collections', 'সংগ্রহ')}
            {p && ' / ' + label(p)}
          </div>
          <h2>
            {kind === 'photo'
              ? t('Photo archive', 'ছবির সংগ্রহ')
              : kind === 'video'
                ? t('Video archive', 'ভিডিও সংগ্রহ')
                : kind === 'map'
                  ? t('Map gallery', 'মানচিত্র সংগ্রহ')
                  : q
                    ? t('Search results', 'অনুসন্ধানের ফলাফল')
                    : t('The archive', 'আর্কাইভ')}
          </h2>
        </div>
        {q ? (
          <SearchBox initial={q} />
        ) : (
          <input
            type="search"
            disabled={!interactive}
            className="max-w-md"
            value={term}
            onChange={(e) => editStep(e.target, { find: e.target.value, page: null })}
            onBlur={(e) => endEdit(e.target)}
            placeholder={t('Search titles, creators and places', 'শিরোনাম, স্রষ্টা ও স্থান খুঁজুন')}
          />
        )}
      </div>
      {hits.length > 0 && (
        <div className="row types">
          {hits.slice(0, 5).map(({ p, score }) => (
            <Link href={href(p)} key={p.id}>
              {score === 4 ? t('Possible match · ', 'সম্ভাব্য মিল · ') : ''}
              {label(p)} ↗
            </Link>
          ))}
        </div>
      )}
      <fieldset className="filters" disabled={!interactive}>
        {!kind && filters('type', t('All media', 'সব মাধ্যম'), typeList)}
        {filters(
          'district',
          t('All districts', 'সব জেলা'),
          districtNames.map((d) => [d.id, label(d)]),
        )}
        {filters(
          'era',
          t('All periods', 'সব সময়'),
          eras.map((e) => [e[0], e[bn ? 1 : 0]]),
        )}
        {filters('source', t('All sources', 'সব উৎস'), vals('source'))}
        {filters('license', t('All licenses', 'সব লাইসেন্স'), vals('license'))}
        {kind === 'map' &&
          ['from', 'to'].map((k, i) => (
            <input
              key={k}
              placeholder={i ? t('To year', 'শেষ বছর') : t('From year', 'শুরু বছর')}
              type="number"
              value={opts[k] || ''}
              onChange={(e) => editStep(e.target, { [k]: e.target.value, page: null })}
              onBlur={(e) => endEdit(e.target)}
            />
          ))}
        <label className="row">
          <input
            type="checkbox"
            checked={opts.verified === 'true'}
            onChange={(e) => {
              filter('verified', e.target.checked ? 'true' : '')
            }}
          />
          {t('Verified only', 'শুধু যাচাইকৃত')}
        </label>
        <button
          className="textlink"
          onClick={() => {
            step({
              type: null,
              district: null,
              era: null,
              source: null,
              license: null,
              verified: null,
              from: null,
              to: null,
              find: null,
              page: null,
            })
          }}
        >
          {t('Reset', 'রিসেট')}
        </button>
      </fieldset>
      {q && !external && (
        <div className="loading">{t('Checking external archives…', 'বাইরের সংগ্রহ খোঁজা হচ্ছে…')}</div>
      )}
      {!!external?.failed.length && (
        <p role="status" className="notice">
          {t('Some services did not respond', 'কিছু উৎস সাড়া দেয়নি')} · {external.failed.join(', ')}.{' '}
          {t('Showing available records.', 'প্রাপ্ত নথি দেখানো হচ্ছে।')}
        </p>
      )}
      {!!external?.items.length && (
        <p className="muted">
          {t(
            'Discovered results link to outside catalogs. Dates, rights and location matches need review.',
            'বাইরের সংগ্রহের তারিখ, স্বত্ব ও স্থান যাচাই প্রয়োজন।',
          )}
        </p>
      )}
      <div className="between">
        <div className="row">
          <small>
            {rows.length} {t('records', 'নথি')}
          </small>
          {!kind && comparisons.length > 0 && (
            <Link className="textlink" href={'/compare?id=' + comparisons[0].id}>
              {t('Before & after', 'তখন ও এখন')} ({comparisons.length}) ↗
            </Link>
          )}
        </div>
        <button
          className="round"
          onClick={() => step({ columns: masonry ? null : 1 })}
          title={t('Change layout', 'বিন্যাস বদলান')}
        >
          {masonry ? <LayoutGrid /> : <Columns3 />}
        </button>
      </div>
      {rows.length ? (
        <Grid rows={rows.slice((page - 1) * 12, page * 12)} masonry={masonry} />
      ) : !local.length && !opts.type && (!q || external) ? (
        <Empty p={p} />
      ) : (
        <p>{t('No records match your filters.', 'এই শর্তে নথি পাওয়া যায়নি।')}</p>
      )}
      {rows.length > 12 && (
        <div className="row">
          {Array.from({ length: Math.ceil(rows.length / 12) }, (_, i) => (
            <button
              key={i}
              className="round"
              aria-pressed={page === i + 1}
              onClick={() => {
                step({ page: i ? i + 1 : null })
                window.scrollTo(0, 0)
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
function Film({ r }: { r: Entry }) {
  const { t } = useSite()
  const [failed, setFailed] = useState(false)
  return failed ? (
    <div className="notice stack" role="status">
      <p>
        {t(
          "The player couldn't load this film. Try the archive’s own player.",
          'ভিডিওটি এখানে চালানো যায়নি। মূল আর্কাইভে দেখুন।',
        )}
      </p>
      <a href={r.url} className="textlink" target="_blank" rel="noreferrer">
        {t('Watch at source', 'মূল উৎসে দেখুন')} ↗
      </a>
    </div>
  ) : (
    <video
      src={r.media}
      controls
      playsInline
      poster={r.image}
      onError={() => setFailed(true)}
      preload="none"
      className="w-full max-h-[72vh] bg-black"
    />
  )
}
function embedURL(url: string) {
  try {
    const u = new URL(url)
    const key =
      u.hostname === 'youtu.be'
        ? u.pathname.slice(1)
        : ['youtube.com', 'www.youtube.com'].includes(u.hostname)
          ? u.searchParams.get('v')
          : ''
    return key && /^[\w-]{11}$/.test(key) ? 'https://www.youtube-nocookie.com/embed/' + key : ''
  } catch {
    return ''
  }
}
export function RecordPage({ r }: { r: Entry }) {
  const { data, title, t, label, bn } = useSite(),
    [reveal, R] = useState(false)
  const place = data.places.find((p) => p.id === r.place),
    embed = embedURL(r.media || '')
  const related = data.records
    .filter((x) => x.id !== r.id && x.type === r.type)
    .sort((a, b) => Number(b.district === r.district) - Number(a.district === r.district))
    .slice(0, 3)
  return (
    <section className="section wrap stack">
      <div className="between">
        <Link href="/archive" className="kicker">
          {t('Archive', 'আর্কাইভ')} / {mediaLabels[r.type][bn ? 1 : 0]}
        </Link>
        <div className="row">
          <Save id={r.id} />
          <Share />
        </div>
      </div>
      <h2>{title(r)}</h2>
      {r.warning && !reveal ? (
        <button className="notice" onClick={() => R(true)}>
          {r.warning} · {t('Reveal record', 'নথি দেখুন')}
        </button>
      ) : embed ? (
        <iframe src={embed} title={r.title} allowFullScreen className="w-full aspect-video" />
      ) : r.media ? (
        <Film key={r.id} r={r} />
      ) : r.image ? (
        <Viewer a={r} />
      ) : ['photo', 'video', 'document'].includes(r.type) ? (
        <div className="notice">
          {t(
            'The holding archive provides access. Check its entry for viewing conditions.',
            'এই নথি মূল সংগ্রহশালায় রাখা আছে। দেখার শর্ত জানতে মূল উৎস খুলুন।',
          )}
        </div>
      ) : null}
      <div className="two">
        <div className="stack">
          <h3>
            {yearText(r)} · {label(place)}
          </h3>
          <p>{(bn && r.bodyBn) || r.description}</p>
          <Credit r={r} />
          {r.provenance && (
            <a className="textlink" href={r.provenance} target="_blank" rel="noreferrer">
              {t('Facebook post cited by Commons', 'কমন্সে উল্লেখ করা ফেসবুক পোস্ট')} ↗
            </a>
          )}
          <div className="row">
            {r.url && (
              <a href={r.url} target="_blank" rel="noreferrer" className="btn">
                {!r.image && r.type === 'video'
                  ? t('Open film listing', 'চলচ্চিত্রের মূল পাতা দেখুন')
                  : !r.image && r.type === 'photo'
                    ? t('View photo at source', 'মূল উৎসে ছবি দেখুন')
                    : t('Original source', 'মূল উৎস')}{' '}
                <ArrowUpRight size={17} />
              </a>
            )}
            {r.download && r.image && (
              <a className="textlink" href={r.image} download>
                <Download size={16} />
                {t('Download', 'ডাউনলোড')}
              </a>
            )}
          </div>
        </div>
        <div className="stack">
          <p>
            {r.verified ? t('Source checked', 'উৎস যাচাইকৃত') : t('Awaiting verification', 'যাচাই বাকি')} ·{' '}
            {r.date || yearText(r)} {r.precision && ' (' + r.precision + ')'}
            {r.published && ' · ' + t('Published', 'প্রকাশ') + ' ' + r.published}
          </p>
          {place && <Link href={href(place)}>{label(place)} ↗</Link>}
          <Link href={'/contribute?record=' + r.id}>{t('Suggest a correction', 'সংশোধন পাঠান')} ↗</Link>
          <Link href={'/contact?record=' + r.id}>
            {t('Report a rights concern', 'স্বত্ব সংক্রান্ত অভিযোগ')} ↗
          </Link>
        </div>
      </div>
      {!!related.length && (
        <>
          <h3 className="mt-12">{t('Related records', 'সম্পর্কিত নথি')}</h3>
          <Grid rows={related} />
        </>
      )}
    </section>
  )
}
export function PlacePage({ p }: { p: Place }) {
  const { data, label, t, bn, title } = useSite()
  const records = data.records.filter((r) => belongs(r, p)),
    pairs = data.pairs.filter((x) => records.some((r) => r.id === x.before))
  const visible = records.filter((r) => r.verified && !r.warning && !!r.image)
  const first =
    visible.find((r) => r.type === 'photo' && r.year && r.year < 2000) ||
    visible.find((r) => r.type === 'photo') ||
    visible[0]
  const related = nearby(p, data.places)
  const desc =
    p.intro ||
    (p.id === 'sylhet'
      ? t(
          'From the Surma riverfront to the tea gardens of Jaflong, explore the changing landscape of northeastern Bangladesh.',
          'সুরমার তীর থেকে জাফলংয়ের চা বাগান ঘুরে দেখুন।',
        )
      : null)
  const router = useRouter()
  const requested = useSteps().get('group')
  const group = records.some((x) => x.type === requested) ? requested : ''
  // Wider-area photographs are explicitly separate and never enter local counts.
  const wider = !records.some((r) => r.type === 'photo' && r.image && r.year && r.year < 2000 && r.verified)
    ? data.records
        .filter(
          (r) =>
            r.district &&
            r.verified &&
            !r.warning &&
            r.image &&
            r.type === 'photo' &&
            r.year &&
            r.year < 2000 &&
            !belongs(r, p),
        )
        .map((r) => ({ r, area: data.places.find((x) => x.id === r.place) }))
        .filter(
          ({ area }) =>
            area && (p.kind === 'district' ? area.division === p.division : area.district === p.district),
        )
        .sort(
          (a, b) =>
            Math.hypot(a.area!.lat - p.lat, a.area!.lng - p.lng) -
            Math.hypot(b.area!.lat - p.lat, b.area!.lng - p.lng),
        )
        .filter((a, i, all) => all.findIndex((b) => a.r.place === b.r.place) === i)
        .slice(0, 3)
    : []
  const view = records
    .filter((r) => !group || r.type === group)
    .sort((a, b) => (a.year || 0) - (b.year || 0))
  return (
    <>
      <section className="section wrap stack">
        <div className="between">
          <Link className="kicker" href={'/explore?place=' + p.id}>
            {p.division} / {p.kind}
          </Link>
          <div className="row">
            <Save id={p.id} />
            <Share />
          </div>
        </div>
        <h1>{label(p)}</h1>
        <div className="two detail">
          <div className="stack">
            {first && (
              <div>
                <Link href={'/record/' + first.id}>
                  <img src={first.image} alt={title(first)} />
                  <span className="leadCaption">
                    <strong>{yearText(first)}</strong>
                    {title(first)} ↗
                  </span>
                </Link>
                <Credit r={first} />
              </div>
            )}
            <p>
              {(bn && p.introBn) ||
                desc ||
                [p.name, p.bn, p.division, 'Bangladesh'].filter(Boolean).join(' · ')}
            </p>
            {p.source && (
              <a href={p.source} className="textlink">
                {t('Historical reference', 'তথ্যসূত্র')} ↗
              </a>
            )}
          </div>
          <div>
            <Atlas selected={p} onPick={(q) => router.push(href(q))} />
            <small>
              {t('Approximate location', 'আনুমানিক অবস্থান')} · {p.lat}° N {p.lng}° E
            </small>
          </div>
        </div>
        <div className="row types">
          <Link href={'/search?q=' + encodeURIComponent(p.name)}>
            {t('Search external archives', 'বাইরের সংগ্রহ খুঁজুন')} ↗
          </Link>
          <Link href={'/satellite?place=' + p.id}>{t('Satellite coverage', 'উপগ্রহ চিত্র')}</Link>
          <Link href="/maps">{t('Historical maps', 'ঐতিহাসিক মানচিত্র')}</Link>
          <Link href={'/contribute?place=' + p.id}>{t('Contribute', 'অবদান')}</Link>
        </div>
        {!records.some((x) => x.verified) && <Empty p={p} />}
        {!!records.length && (
          <>
            <h3 className="mt-12">{t('Location timeline', 'স্থানের সময়রেখা')}</h3>
            <div className="tabs">
              {['', ...new Set(records.map((x) => x.type))].map((k) => (
                <button key={k} aria-pressed={k === group} onClick={() => step({ group: k })}>
                  {k ? mediaLabels[k as Entry['type']][bn ? 1 : 0] : t('All records', 'সব নথি')}
                </button>
              ))}
            </div>
            <Grid rows={view} />
          </>
        )}
        {!!wider.length && (
          <>
            <h3 className="mt-9">
              {p.kind === 'district'
                ? t('Elsewhere in this division', 'এই বিভাগের অন্যান্য স্থানে')
                : t('Elsewhere in this district', 'এই জেলার অন্যান্য স্থানে')}
            </h3>
            <p className="muted">
              {t(
                'These photographs are from other places in the region.',
                'এই ছবিগুলো একই অঞ্চলের অন্য জায়গার।',
              )}
            </p>
            <Grid
              rows={wider.map(({ r, area }) => ({
                ...r,
                title: area!.name + ' · ' + r.title,
                bn: area!.bn + ' · ' + (r.bn || r.title),
              }))}
            />
          </>
        )}
        <CollectionLinks key={p.id} place={p} />
        <h3 className="mt-9">{t('Nearby places', 'আশপাশের স্থান')}</h3>
        <div className="row types">
          {related.map((l) => (
            <Link key={l.id} href={href(l)}>
              {label(l)} ↗
            </Link>
          ))}
        </div>
      </section>
      {pairs.length > 0 && <Compare pairs={pairs} />}
    </>
  )
}
export function Discover() {
  const { data, t, label } = useSite()
  return (
    <section className="section wrap">
      <div className="sectionHead">
        <div>
          <div className="kicker">{t('Featured places', 'নির্বাচিত স্থান')}</div>
          <h2>{t('Places with a past', 'ইতিহাসের পথে')}</h2>
        </div>
        <Link className="textlink" href="/photos">
          {t('Photo archive', 'ছবি সংগ্রহ')}
          <ArrowRight size={18} />
        </Link>
      </div>
      <div className="stories">
        {[
          ['panam-city', 'ky32'],
          ['hardinge-bridge', 'ky3'],
          ['shilaidaha-kuthibari', 'ky15'],
        ].map(([id, photo]) => {
          const p = data.places.find((p) => p.id === id),
            r = data.records.find((r) => r.id === photo)
          return p && r && !r.warning ? (
            <Link key={id} href={href(p)}>
              <img loading="lazy" src={r.image} alt={r.title} />
              <small>
                {yearText(r)} · {p.division} · {data.records.filter((r) => belongs(r, p)).length}{' '}
                {t('records', 'নথি')}
              </small>
              <h3>{label(p)} ↗</h3>
              <p>{t(p.intro!, p.introBn!)}</p>
            </Link>
          ) : null
        })}
      </div>
    </section>
  )
}
export function Highlights() {
  const { data, t } = useSite()
  return (
    <>
      <section className="section wrap">
        <div className="sectionHead">
          <h2>{t('From the archive', 'সংগ্রহ থেকে')}</h2>
          <Link href="/archive" className="textlink">
            {t('All records', 'সব নথি')} <ArrowRight size={18} />
          </Link>
        </div>
        <Grid rows={data.records.filter((r) => ['ct1', 'interview', 'ht1'].includes(r.id))} />
      </section>
      <section className="contributeStrip">
        <div className="wrap between">
          <div>
            <div className="kicker">{t('Community contributions', 'জনগণের অবদান')}</div>
            <h2>{t('What’s in your family album?', 'আপনার পারিবারিক অ্যালবামে কী আছে?')}</h2>
            <p>
              {t(
                'Share a photograph, the place it was taken and the story behind it.',
                'একটি ছবি, তার স্থান আর পেছনের গল্প তুলে ধরুন।',
              )}
            </p>
          </div>
          <Link className="explore" href="/contribute">
            {t('Contribute a memory', 'স্মৃতি যোগ করুন')}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </>
  )
}
