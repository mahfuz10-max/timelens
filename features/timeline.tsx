'use client'
import { step, useSteps, editStep, endEdit } from '@/hooks/steps'
import Link from 'next/link'
import { eras, yearText } from '@/data/catalog'
import { useSite } from '@/hooks/site'
import { districtNames } from '@/data/places'
import { ArrowRight } from 'lucide-react'
export function Timeline({ home = false }: { home?: boolean }) {
  const { data, t, bn, label, title } = useSite()
  const search = useSteps()
  const era = Number(search.get('period') ?? (home ? 3 : -1))
  const district = search.get('district') || ''
  const from = search.get('from') || '',
    to = search.get('to') || ''
  const events = data.records
    .filter(
      (r) =>
        r.type === 'event' &&
        r.year &&
        (!district || r.district === district) &&
        (!from || r.year >= +from) &&
        (!to || r.year <= +to),
    )
    .sort((a, b) => a.year! - b.year!)
  const current = eras[era],
    matched = events.filter((r) => !current || (r.year! >= current[2] && r.year! <= current[3]))
  return (
    <section className="section wrap">
      <div className="sectionHead">
        <div>
          <div className="kicker">{t('Historical timeline', 'ঐতিহাসিক সময়রেখা')}</div>
          <h2>{t('A history in time', 'সময়ের ধারায় ইতিহাস')}</h2>
        </div>
        {home ? (
          <Link href="/timeline" className="textlink">
            {t('Full timeline', 'পুরো সময়রেখা')}
            <ArrowRight size={18} />
          </Link>
        ) : (
          <div className="filters">
            <select
              value={district}
              aria-label="Filter district"
              onChange={(e) => {
                step({ district: e.target.value, period: null })
              }}
            >
              <option value="">{t('All districts', 'সব জেলা')}</option>
              {districtNames.map((d) => (
                <option key={d.id} value={d.id}>
                  {label(d)}
                </option>
              ))}
            </select>
            {[from, to].map((v, i) => (
              <input
                type="number"
                placeholder={i ? t('To year', 'শেষ বছর') : t('From year', 'শুরু বছর')}
                key={i}
                value={v}
                onChange={(e) => editStep(e.target, { [i ? 'to' : 'from']: e.target.value, period: null })}
                onBlur={(e) => endEdit(e.target)}
              />
            ))}
          </div>
        )}
      </div>
      <div className="timeTrack">
        {eras.map(([en, b, start], i) => (
          <button key={en} aria-pressed={era === i} onClick={() => step({ period: i })}>
            <span>{i ? start : t('Early', 'প্রাচীন')}</span>
            {t(en, b)}
          </button>
        ))}
      </div>
      {matched.map((event) => {
        const span = eras.find((e) => event.year! >= e[2] && event.year! <= e[3])!
        const linked = data.records
          .filter(
            (r) =>
              r.type !== 'event' &&
              r.year &&
              r.year >= span[2] &&
              r.year <= span[3] &&
              r.type !== 'satellite',
          )
          .sort(
            (a, b) =>
              Number(b.place === event.place) - Number(a.place === event.place) ||
              Math.abs(a.year! - event.year!) - Math.abs(b.year! - event.year!),
          )
        const img = linked.find((r) => r.image && !r.warning)
        return (
          <article className="event" key={event.id}>
            <div>
              <div className="eraYear">{yearText(event)}</div>
              <h3>{title(event)}</h3>
              <p>{(bn && event.bodyBn) || event.description}</p>
              <a className="textlink" href={event.url}>
                {event.source} ↗
              </a>
            </div>
            {img && (
              <Link href={'/record/' + img.id}>
                <img loading="lazy" src={img.image} alt={title(img)} />
                <small>
                  {t('From this era', 'এই সময়ের')} · {yearText(img)} · {title(img)}
                </small>
              </Link>
            )}
            <div className="stack">
              {linked
                .filter((x) => x !== img)
                .slice(0, 3)
                .map((r) => (
                  <Link key={r.id} href={'/record/' + r.id}>
                    {yearText(r)} · {title(r)} ↗
                  </Link>
                ))}
            </div>
          </article>
        )
      })}
      {!matched.length && (
        <p className="notice">{t('No events match these filters.', 'এই সময়ে কোনো ঘটনা পাওয়া যায়নি।')}</p>
      )}
      {!home && (
        <button
          className="textlink"
          onClick={() => {
            step({ district: null, from: null, to: null, period: null })
          }}
        >
          {t('View all events', 'সব ঘটনা দেখুন')}
        </button>
      )}
    </section>
  )
}
