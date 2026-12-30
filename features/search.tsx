'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Search, ArrowRight, ArrowUpRight, Clock3, MapPin } from 'lucide-react'
import { useSite, request } from '@/hooks/site'
import { resolve } from '@/lib/search'
import { href } from '@/data/places'
import type { Place } from '@/types'
export function SearchBox({
  modal = false,
  choose,
  initial = '',
}: {
  modal?: boolean
  choose?: (p: Place) => void
  initial?: string
}) {
  const { data, label, t, open, account } = useSite(),
    [q, Q] = useState(initial),
    [on, F] = useState(modal),
    [recent, R] = useState<string[]>([]),
    [active, A] = useState(-1)
  const router = useRouter()
  const hits = resolve(q, data.places).slice(0, 6)
  useEffect(() => {
    R(
      Array.from(
        new Set([...(account.user?.history || []), ...JSON.parse(localStorage.recent || '[]')]),
      ) as string[],
    )
  }, [account])
  const save = (s: string) => {
    localStorage.recent = JSON.stringify([s, ...recent.filter((x) => x !== s)].slice(0, 8))
    F(false)
    open('')
  }
  const select = (p: Place) => {
    save(p.name)
    request('history', { query: p.name }).catch(() => {})
    if (choose) {
      choose(p)
      Q('')
    } else router.push(href(p))
  }
  return (
    <form
      className={'searchbox ' + (modal ? 'modal' : '')}
      onBlur={(e) => {
        if (!modal && !e.currentTarget.contains(e.relatedTarget)) F(false)
      }}
      onSubmit={(e) => {
        e.preventDefault()
        if (hits[active]) return select(hits[active].p)
        if (!q.trim()) return
        save(q)
        router.push('/search?q=' + encodeURIComponent(q.trim()))
      }}
    >
      <div className="query">
        <Search />
        <input
          autoComplete="off"
          maxLength={100}
          autoFocus={modal}
          aria-label={t('Search locations', 'স্থান খুঁজুন')}
          value={q}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              A(Math.min(hits.length - 1, Math.max(-1, active + (e.key === 'ArrowDown' ? 1 : -1))))
            }
            if (e.key === 'Escape') F(false)
          }}
          onFocus={() => F(true)}
          placeholder={t('Search a place, district or landmark…', 'স্থান, জেলা বা স্থাপনা খুঁজুন…')}
          onChange={(e) => {
            Q(e.target.value)
            F(true)
            A(-1)
          }}
        />
        <button aria-label={t('Search', 'খুঁজুন')}>
          <ArrowRight />
        </button>
      </div>
      {on && (
        <div className="suggestions">
          {!q && recent.length > 0 && (
            <>
              <small>{t('Recently searched', 'সম্প্রতি খুঁজেছেন')}</small>
              {recent.slice(0, 3).map((s) => (
                <button type="button" key={s} onClick={() => Q(s)}>
                  <Clock3 size={17} />
                  {s}
                </button>
              ))}
            </>
          )}
          {!q && <small>{t('Explore places', 'স্থান দেখুন')}</small>}
          {(q
            ? hits
            : ['dhaka', 'sylhet', 'kushtia', 'sonargaon'].map((id) => ({
                p: data.places.find((p) => p.id === id)!,
                score: 0,
              }))
          ).map(({ p, score }, i) => (
            <button
              type="button"
              key={p.id}
              className={active === i ? 'active' : ''}
              onClick={() => select(p)}
            >
              <MapPin size={17} />
              {label(p)}{' '}
              <span>
                {score === 4
                  ? t('Possible match', 'সম্ভাব্য মিল')
                  : p.kind === 'district'
                    ? t('District', 'জেলা')
                    : data.places.find((x) => x.id === p.district)?.name}
              </span>
            </button>
          ))}
          {q && (
            <Link href={'/search?q=' + encodeURIComponent(q)} onClick={() => save(q)}>
              <ArrowUpRight size={18} />
              {t('Search all archives for', 'সব সংগ্রহে খুঁজুন')} “{q}”
            </Link>
          )}
        </div>
      )}
    </form>
  )
}
