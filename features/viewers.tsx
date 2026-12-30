'use client'
import { useState, useRef } from 'react'
import { step, useSteps } from '@/hooks/steps'
import Link from 'next/link'
import {
  Maximize2,
  Plus,
  Minus,
  RotateCcw,
  ChevronsLeftRight,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'
import { useSite } from '@/hooks/site'
import { yearText, regions } from '@/data/catalog'
import { Dialog } from '@/components/ui/dialog'
import { catalogScenes, worldview } from '@/adapters/satellite'
import { Atlas } from './explorer'
import type { Entry, Pair } from '@/types'
export function Credit({ r }: { r: Entry }) {
  const { t } = useSite()
  return (
    <span className="credit">
      {r.creator && r.creator + ' · '}
      {r.url ? (
        <a href={r.url} target="_blank" rel="noreferrer">
          {r.source} ↗
        </a>
      ) : (
        r.source
      )}{' '}
      ·{' '}
      {r.licenseUrl ? (
        <a href={r.licenseUrl} target="_blank" rel="noreferrer">
          {r.license}
        </a>
      ) : (
        r.license || t('Rights unknown', 'স্বত্ব অজানা')
      )}
    </span>
  )
}
export function Viewer({
  a,
  b,
  side = false,
  align,
  geo = false,
}: {
  a: Entry
  b?: Entry
  side?: boolean
  align?: string
  geo?: boolean
}) {
  const { t, title } = useSite()
  const [full, F] = useState(false),
    [split, S] = useState(50),
    [zoom, Z] = useState(1),
    [xy, P] = useState([0, 0])
  const start = useRef([0, 0])
  const [failed, fail] = useState(false)
  const photo = (r: Entry, second = false) => (
    <div
      className={'viewLayer ' + (second ? 'upper' : '')}
      style={second && !side ? { clipPath: 'inset(0 0 0 ' + split + '%)' } : undefined}
    >
      <img
        src={r.image}
        onError={() => fail(true)}
        alt={title(r)}
        loading="lazy"
        draggable={false}
        style={{ transform: 'translate(' + xy[0] + 'px,' + xy[1] + 'px) scale(' + zoom + ')' }}
      />
    </div>
  )
  function zoomBy(amount: number) {
    Z(Math.max(1, Math.min(5, zoom + amount)))
    if (zoom + amount <= 1) P([0, 0])
  }
  const controls = (
    <div className="row controls">
      <button title={t('Zoom out', 'ছোট করুন')} className="round" onClick={() => zoomBy(-0.5)}>
        <Minus />
      </button>
      <button title={t('Zoom in', 'বড় করুন')} className="round" onClick={() => zoomBy(0.5)}>
        <Plus />
      </button>
      <button
        className="round"
        title={t('Reset view', 'আবার দেখুন')}
        onClick={() => {
          Z(1)
          P([0, 0])
          S(50)
        }}
      >
        <RotateCcw />
      </button>
      {!full && (
        <button className="round" title={t('Full screen', 'পূর্ণ পর্দা')} onClick={() => F(true)}>
          <Maximize2 />
        </button>
      )}
    </div>
  )
  const body = (
    <>
      <div
        data-alignment={align}
        className={
          'viewer ' +
          (b ? 'double ' : 'single ') +
          (align ? 'aligned ' : '') +
          (side ? 'side ' : '') +
          (geo ? 'orbital ' : '') +
          (zoom > 1 ? 'panning' : '')
        }
        onPointerDown={(e) => {
          if (zoom <= 1 || (e.target as Element).tagName === 'INPUT') return
          e.currentTarget.setPointerCapture(e.pointerId)
          start.current = [e.clientX - xy[0], e.clientY - xy[1]]
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            const bound = (v: number, l: number) => Math.max(-l, Math.min(l, v))
            P([
              bound(
                e.clientX - start.current[0],
                (e.currentTarget.clientWidth * (zoom - 1)) / (side ? 4 : 2),
              ),
              bound(e.clientY - start.current[1], (e.currentTarget.clientHeight * (zoom - 1)) / 2),
            ])
          }
        }}
      >
        {photo(a)}
        {b && photo(b, true)}
        {b && (
          <>
            <span className="date leftDate">{yearText(a)}</span>
            <span className="date rightDate">{yearText(b)}</span>
            {!side && (
              <>
                <span className="divider" style={{ left: split + '%' }}>
                  <i>
                    <ChevronsLeftRight size={21} />
                  </i>
                </span>
                <input
                  aria-label={t('Comparison divider', 'তুলনার সীমা')}
                  type="range"
                  min={0}
                  max={100}
                  value={split}
                  onChange={(e) => S(+e.target.value)}
                  style={zoom > 1 ? { width: '100%', top: '42%', height: '16%' } : undefined}
                />
              </>
            )}
          </>
        )}
      </div>
      <div className="between viewerFoot">
        <div>
          {[a, ...(b ? [b] : [])].map((r) => (
            <div key={r.id} className="credit">
              {yearText(r)} · <Credit r={r} />
            </div>
          ))}
        </div>
        {controls}
      </div>
    </>
  )
  if (failed)
    return (
      <p className="notice">
        {t('Image unavailable. Check the source record.', 'ছবি পাওয়া যায়নি। মূল উৎস দেখুন।')} <Credit r={a} />
      </p>
    )
  return (
    <>
      {body}
      {full && (
        <Dialog title={title(a)} wide close={() => F(false)}>
          {body}
        </Dialog>
      )}
    </>
  )
}
export function Compare({ pairs, home = false }: { pairs?: Pair[]; home?: boolean }) {
  const { data, t, label } = useSite(),
    selection = useSteps().get('pair')
  const list = (pairs || data.pairs).filter((pair) =>
    [pair.before, pair.after].every((id) => data.records.some((r) => r.id === id && r.image)),
  )
  if (!list.length) return null
  const index = Math.max(
    0,
    list.findIndex((x) => x.id === selection),
  )
  const pair = list[index] || list[0],
    a = data.records.find((r) => r.id === pair.before)!,
    b = data.records.find((r) => r.id === pair.after)!
  const pairName = (item: Pair) => {
    if (item.name) return t(item.name, item.bn || item.name)
    const place = data.records.find((r) => r.id === item.before)?.place
    return label(data.places.find((p) => p.id === place))
  }
  const move = (direction: number) =>
    step({ pair: list[(index + direction + list.length) % list.length].id })
  return (
    <section className="section wrap" id="then-now">
      <div className="sectionHead">
        <div>
          <div className="kicker">
            {t('Photographic comparison', 'ছবিতে তুলনা')}
            {list.length > 1 && ` · ${index + 1} / ${list.length}`}
          </div>
          <h2>{t('Then & now', 'তখন ও এখন')}</h2>
        </div>
        {list.length > 1 && (
          <div className="comparisonNav">
            <button
              type="button"
              className="round"
              aria-label={t('Previous comparison', 'আগের তুলনা')}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <select
              aria-label={t('Comparison location', 'তুলনার স্থান')}
              value={index}
              onChange={(e) => step({ pair: list[+e.target.value].id })}
            >
              {list.map((l, i) => (
                <option key={l.id} value={i}>
                  {pairName(l)}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="round"
              aria-label={t('Next comparison', 'পরের তুলনা')}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      <Viewer key={pair.id} a={a} b={b} side={!pair.aligned} align={pair.aligned ? pair.id : undefined} />
      <div className="between align-start">
        <div>
          <h3 aria-live="polite">
            {pairName(pair)} · {yearText(a)} — {yearText(b)}
          </h3>
          <p className="muted mt-2">
            {pair.description
              ? t(pair.description, pair.bodyBn || pair.description)
              : pair.aligned
                ? t(
                    'Drag to compare the façade. The framing and viewpoints differ slightly.',
                    'ছবি দুটির দৃষ্টিকোণে সামান্য পার্থক্য আছে। তুলনা করতে টানুন।',
                  )
                : t(
                    'Two different viewpoints of the same place, shown side by side.',
                    'একই স্থানের দুই ভিন্ন কোণ থেকে তোলা ছবি।',
                  )}
          </p>
        </div>
        {home && (
          <Link className="textlink" href={'/compare?pair=' + pair.id}>
            {t('All comparisons', 'সব তুলনা')}
            <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
    </section>
  )
}
export function Maps({ home = false }: { home?: boolean }) {
  const { data, t, title } = useSite(),
    search = useSteps(),
    id = search.get('map') || 'ma17',
    mode = search.get('view') || 'old',
    [alpha, A] = useState(0.6)
  const maps = data.records.filter((r) => r.type === 'map' && r.image && !r.warning)
  const m = maps.find((r) => r.id === id) || maps[0]
  if (!m) return <p>{t('No mapped records', 'মানচিত্র নেই')}</p>
  return (
    <section className="section wrap">
      <div className="sectionHead">
        <div>
          <div className="kicker">{t('Cartography', 'মানচিত্রবিদ্যা')}</div>
          <h2>{t('Historical maps', 'ঐতিহাসিক মানচিত্র')}</h2>
        </div>
        {home && (
          <Link className="textlink" href="/maps">
            {t('View map archive', 'মানচিত্র সংগ্রহ')}
            <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
      <div className="between toolBar">
        <select
          aria-label="Select historical map"
          value={m.id}
          onChange={(e) => {
            step({ map: e.target.value, view: null })
          }}
        >
          {maps.map((r) => (
            <option key={r.id} value={r.id}>
              {yearText(r)} · {title(r)}
            </option>
          ))}
        </select>
        <div className="tabs">
          {[
            ['old', t('Historical', 'পুরনো')],
            ['both', t('Compare today', 'বর্তমানের সাথে তুলনা')],
            ...(m.bounds ? [['overlay', t('Overlay', 'আবরণ')]] : []),
          ].map(([v, n]) => (
            <button key={v} onClick={() => step({ view: v })} aria-pressed={mode === v}>
              {n}
            </button>
          ))}
        </div>
      </div>
      <div className={mode === 'both' ? 'two' : ''}>
        {mode !== 'overlay' && (
          <div>
            <Viewer a={m} key={id} />
          </div>
        )}
        {mode !== 'old' && (
          <div className="currentMap">
            <Atlas streets overlay={mode === 'overlay' ? m : undefined} opacity={alpha} />
            {mode === 'overlay' && (
              <input
                aria-label="Opacity"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={alpha}
                onChange={(e) => A(+e.target.value)}
              />
            )}
          </div>
        )}
      </div>
      <p className="muted">
        {m.description}{' '}
        {!m.bounds &&
          t(
            'This sheet has no verified georeference. Compare the two maps independently.',
            'নির্ভরযোগ্য ভূস্থানাঙ্ক নেই। মানচিত্র দুটি আলাদাভাবে দেখুন।',
          )}
      </p>
    </section>
  )
}
export function Satellite({ place, home = false }: { place?: string; home?: boolean }) {
  const { data, t, bn, title } = useSite()
  const sets = catalogScenes.scenes(data.records)
  const pt = data.places.find((x) => x.id === place)
  const found = pt
    ? sets.findIndex(([r]) => {
        const [w, s, e, n] = r.bounds!
        return pt.lng > w && pt.lng < e && pt.lat < n && pt.lat > s
      })
    : 0
  const search = useSteps()
  const index = Number(search.get('region') ?? Math.max(found, 0))
  const idx = sets[index] ? index : 0
  const from = Number(search.get('start') ?? 0),
    to = Number(search.get('end') ?? -1)
  const side = search.has('side')
  const list = sets[idx] || sets[0]
  if (!list) return <p>{t('No comparable scenes available', 'তুলনাযোগ্য দৃশ্য নেই')}</p>
  const a = list[from] || list[0],
    b = list.at(to) || list[list.length - 1]
  const names = (i: number) =>
    regions.find((x) => x.bounds.join(',') === sets[i][0].bounds?.join(','))?.[bn ? 'bn' : 'name'] ||
    title(sets[i][0])
  return (
    <section className="section wrap satellite">
      <div className="sectionHead">
        <div>
          <div className="kicker">{t('Earth observation', 'পৃথিবী পর্যবেক্ষণ')}</div>
          <h2>{t('Satellite time machine', 'সময়ের উপগ্রহ চিত্র')}</h2>
        </div>
        {home && (
          <Link className="textlink" href="/satellite">
            {t('Open viewer', 'পুরো দেখুন')}
            <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
      {pt && (
        <a className="textlink mb-5" target="_blank" rel="noreferrer" href={worldview(pt.lat, pt.lng)}>
          {t('Explore this location in NASA Worldview', 'নাসা ওয়ার্ল্ডভিউতে স্থানটি দেখুন')} ↗
        </a>
      )}
      {found < 0 && (
        <p className="notice">
          {t(
            'This place is outside the available scenes. Showing Greater Dhaka.',
            'এই স্থানের ছবি নেই। বৃহত্তর ঢাকা দেখানো হচ্ছে।',
          )}
        </p>
      )}
      <div className="orbitalGrid">
        <div>
          <Viewer key={a.id + b.id} a={a} b={b} side={side} geo />
        </div>
        <div className="stack">
          <label>
            {t('Region', 'অঞ্চল')}
            <select
              value={idx}
              onChange={(e) => {
                step({ region: e.target.value, start: null, end: null })
              }}
            >
              {sets.map((s, i) => (
                <option key={s[0].id} value={i}>
                  {names(i)}
                </option>
              ))}
            </select>
          </label>
          <div className="two">
            {[a, b].map((r, i) => (
              <label key={i}>
                {i ? t('After', 'পরে') : t('Before', 'আগে')}
                <select
                  value={list.indexOf(r)}
                  onChange={(e) => step({ [i ? 'end' : 'start']: e.target.value })}
                >
                  {list.map((x, j) => (
                    <option key={x.id} value={j} disabled={i ? j <= from : j >= list.indexOf(b)}>
                      {x.date}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="tabs">
            <button onClick={() => step({ side: null })} aria-pressed={!side}>
              {t('Swipe', 'স্লাইড')}
            </button>
            <button aria-pressed={side} onClick={() => step({ side: 1 })}>
              {t('Side by side', 'পাশাপাশি')}
            </button>
          </div>
          <h3>{names(idx)}</h3>
          <p>
            {a.source.includes('MODIS') &&
              t(
                'Trace the river channels and the edges of cultivated land. In MODIS false colour, vegetation appears green and open water appears dark.',
                'মোদিসের কৃত্রিম রঙের ছবিতে সবুজ গাছপালা ও গাঢ় জলরাশির পরিবর্তন দেখুন।',
              )}
          </p>
          <p className="muted">
            {a.source} · {a.resolution}
            <br />
            {t(
              'Daily scenes. Haze, cloud and seasonal water levels can obscure changes.',
              'দৈনিক চিত্র। কুয়াশা, মেঘ ও ঋতুভেদে পানির উচ্চতা পরিবর্তন আড়াল করতে পারে।',
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
