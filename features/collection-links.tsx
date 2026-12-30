'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useSite } from '@/hooks/site'
import type { Entry, Place } from '@/types'
import { mediaLabels } from '@/lib/search'
import { yearText } from '@/data/catalog'

type Results = { items: Entry[]; failed: string[] }
export function CollectionLinks({ place }: { place: Place }) {
  const { t, bn, label, data } = useSite()
  const [result, setResult] = useState<Results | null>(null)
  const term = encodeURIComponent(place.name)
  useEffect(() => {
    const controller = new AbortController()
    // Delay until the visitor settles on a location. Navigating away cancels the lookup.
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/search?externalOnly=1&size=100&q=' + term, {
          signal: controller.signal,
        })
        if (!res.ok) throw Error()
        const { items, failed }: Results = await res.json()
        const visual = items.filter((r) => ['photo', 'video', 'map'].includes(r.type))
        const others = items.filter((r) => r.type === 'document' && r.source !== 'Wikidata')
        setResult({ items: [...visual, ...others].slice(0, 5), failed })
      } catch {
        if (!controller.signal.aborted) setResult({ items: [], failed: ['external'] })
      }
    }, 450)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [term])
  const historic =
    place.aliases?.find((a) =>
      /^(Chittagong|Dacca|Old Dacca|Jessore|Comilla|Barisal|Bogra|Srimangal)$/.test(a),
    ) || place.name
  const searchLinks = [
    [
      'fb-photo',
      t('Old photographs on Facebook', 'ফেসবুকে পুরোনো ছবি'),
      'https://www.facebook.com/search/posts/?q=' + encodeURIComponent(place.bn + ' পুরোনো ছবি'),
    ],
    [
      'pathe',
      t('British Pathé footage', 'ব্রিটিশ পাথের চলচ্চিত্র'),
      'https://www.britishpathe.com/search/?searchQuery=' + encodeURIComponent(historic),
    ],
    [
      'commons',
      'Wikimedia Commons',
      'https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=' +
        encodeURIComponent(place.name + ' Bangladesh'),
    ],
    [
      'internet',
      'Internet Archive',
      'https://archive.org/search?query=' +
        encodeURIComponent('("' + historic + '" OR "' + place.name + '") AND mediatype:movies'),
    ],
  ]
  return (
    <section className="localSources stack">
      <div className="between">
        <h3>
          {t('Other collections', 'অন্যান্য সংগ্রহ')} · {label(place)}
        </h3>
        <Link className="textlink" href={'/search?q=' + term}>
          {t('Full search', 'সব ফলাফল')} ↗
        </Link>
      </div>
      {result === null ? (
        <p className="muted" role="status">
          {t('Looking for archive matches…', 'আর্কাইভে মিল খোঁজা হচ্ছে…')}
        </p>
      ) : (
        <>
          {result.items.length > 0 ? (
            <>
              <p>
                {t(
                  'Possible matches from public catalogs. Dates, places and rights need review.',
                  'বাইরের আর্কাইভে সম্ভাব্য মিল। তারিখ, স্থান ও স্বত্ব যাচাই বাকি।',
                )}
              </p>
              <div>
                {result.items.map((r) => (
                  <a key={r.id} className="sourceMatch" href={r.url} rel="noreferrer" target="_blank">
                    <span>
                      {mediaLabels[r.type][bn ? 1 : 0]} {r.year ? ' · ' + yearText(r) : ''}
                    </span>
                    <span>{r.title}</span>
                    <small>{r.source}</small>
                    <ArrowUpRight size={18} />
                  </a>
                ))}
              </div>
            </>
          ) : (
            !result.failed.length && (
              <p>
                {t(
                  'No additional matches in the connected catalogs.',
                  'সংযুক্ত আর্কাইভে আর কোনো মিল পাওয়া যায়নি।',
                )}
              </p>
            )
          )}
          {!!result.failed.length && (
            <p role="status" className="muted">
              {t(
                'Some archives did not respond. You can search them directly below.',
                'কিছু আর্কাইভ সাড়া দেয়নি। নিচের লিংকে সরাসরি খুঁজতে পারেন।',
              )}
            </p>
          )}
        </>
      )}
      <div className="row types">
        {searchLinks
          .filter(([id]) => data.sources.some((s) => s.id === id && s.enabled))
          .map(([id, name, url]) => (
            <a key={id} href={url} rel="noreferrer" target="_blank">
              {name} ↗
            </a>
          ))}
      </div>
    </section>
  )
}
