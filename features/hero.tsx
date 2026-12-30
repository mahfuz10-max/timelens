'use client'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Mouse } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/header'
import { useSteps, step } from '@/hooks/steps'
import { useSite } from '@/hooks/site'
import { outline } from '@/data/outline'
export const slides = [
  [
    'sylhet',
    'sy31',
    'Sylhet',
    'Sylhet Division',
    'সিলেট বিভাগ',
    'Tea gardens, misty hills and the winding Surma River.',
    'চা বাগান, কুয়াশায় ঢাকা পাহাড় আর সুরমার শান্ত জল।',
  ],
  [
    'coxs-bazar',
    'cb24',
    'Cox’s Bazar',
    'Chattogram Division',
    'চট্টগ্রাম বিভাগ',
    'Fishing boats and an unbroken line of sand along the Bay of Bengal.',
    'বঙ্গোপসাগরের তীরে মাছ ধরার নৌকা আর দীর্ঘ বালুকাবেলা।',
  ],
  [
    'bandarban',
    'ba5',
    'Bandarban',
    'Chattogram Division',
    'চট্টগ্রাম বিভাগ',
    'A golden temple rises above the wooded hills of the Sangu valley.',
    'সাঙ্গু উপত্যকার সবুজ পাহাড়ের ওপরে সোনালি মন্দির।',
  ],
  [
    'rangamati',
    'ra0',
    'Rangamati',
    'Chattogram Division',
    'চট্টগ্রাম বিভাগ',
    'A maze of islands and forested shores, connected by boat.',
    'নৌপথে জড়ানো অসংখ্য দ্বীপ আর সবুজ তীর।',
  ],
  [
    'old-dhaka',
    'da4',
    'Old Dhaka',
    'Dhaka Division',
    'ঢাকা বিভাগ',
    'Palace courtyards and winding lanes along the Buriganga.',
    'বুড়িগঙ্গার তীরে প্রাসাদের উঠান আর আঁকাবাঁকা গলি।',
  ],
]
const num = (n: number) => ('0' + n).slice(-2)
export function Hero() {
  const { t, bn, data, label } = useSite()
  const selection = useSteps().get('slide')
  const [scrolled, I] = useState(0),
    [compact, C] = useState(false),
    [offset, O] = useState(0)
  const reduced = useReducedMotion(),
    track = useRef<HTMLElement>(null),
    start = useRef<number | null>(null),
    drag = useRef(false)
  const index = compact
    ? Math.max(
        0,
        slides.findIndex((row) => row[0] === selection),
      )
    : scrolled
  const [id, photo, title, division, divBn, copy, bcopy] = slides[index]
  const p = data.places.find((p) => p.id === id)!
  const url = '/' + (id === 'old-dhaka' ? 'place' : 'district') + '/' + id
  useEffect(() => {
    const sync = () => {
      const el = track.current
      if (!el) return
      const compact = el.offsetHeight === el.firstElementChild!.clientHeight
      C(compact)
      if (compact) return
      const step = (el.offsetHeight - el.firstElementChild!.clientHeight) / 4
      I(Math.min(4, Math.max(0, Math.round(-el.getBoundingClientRect().top / step))))
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])
  function move(i: number) {
    const el = track.current!
    i = (i + 5) % 5
    const range = el.offsetHeight - el.firstElementChild!.clientHeight
    I(i)
    if (!range) step({ slide: i ? slides[i][0] : null })
    if (range > 0) window.scrollTo({ top: el.offsetTop + (range * i) / 4, behavior: 'instant' })
  }
  return (
    <section
      className="track"
      id="hero"
      ref={track}
      aria-label={t('Featured destinations', 'নির্বাচিত স্থান')}
    >
      <div className="stage">
        <div
          className="hero"
          role="region"
          tabIndex={0}
          aria-roledescription="carousel"
          onKeyDown={(e) => {
            if (e.currentTarget.contains(e.target as Node) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
              e.preventDefault()
              move(index + (e.key === 'ArrowLeft' ? -1 : 1))
            }
          }}
        >
          {slides.map(([, img]) => (
            <img
              key={img}
              className={'backdrop ' + (photo === img ? 'current' : '')}
              src={'/images/' + img + '.webp'}
              alt=""
              draggable={false}
            />
          ))}
          <div className="scrim" />
          <Header hero />
          <div
            className="carousel"
            onPointerDown={(e) => {
              if (e.button === 0) {
                start.current = e.clientX
                drag.current = false
              }
            }}
            onPointerMove={(e) => {
              if (start.current !== null && Math.abs(e.clientX - start.current) > 7) {
                e.currentTarget.setPointerCapture(e.pointerId)
                drag.current = true
                O(Math.max(-90, Math.min(90, e.clientX - start.current)))
              }
            }}
            onPointerCancel={() => {
              start.current = null
              O(0)
            }}
            onPointerUp={(e) => {
              if (start.current !== null && Math.abs(e.clientX - start.current) > 38)
                move(index + (e.clientX < start.current ? 1 : -1))
              start.current = null
              O(0)
            }}
          >
            <div className="fan" style={{ transform: 'translateX(' + offset * 0.7 + 'px)' }}>
              {slides.map((slide, i) => {
                const pos = ((i - index + 7) % 5) - 2
                return (
                  <button
                    key={slide[0]}
                    className={'panel pos' + pos}
                    aria-label={slide[2]}
                    aria-pressed={i === index}
                    tabIndex={Math.abs(pos) === 2 ? -1 : 0}
                    onClick={(e) => {
                      if (!drag.current || e.detail === 0) move(i)
                    }}
                  >
                    <img
                      src={'/images/' + slide[1] + '.webp'}
                      alt={slide[2]}
                      fetchPriority={i === 0 ? 'high' : 'auto'}
                      draggable={false}
                    />
                  </button>
                )
              })}
            </div>
            <div className="destination" aria-live="polite">
              <motion.div
                key={id}
                initial={reduced ? false : { opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <div className="division">
                  <MapPin size={16} strokeWidth={1.8} />
                  {t(division, divBn)}
                </div>
                <h1 className={title.length > 8 ? 'long' : ''}>{bn ? label(p) : title}</h1>
                <p>{t(copy, bcopy)}</p>
              </motion.div>
              <Link
                className="explore"
                href={url}
                onClick={(e) => {
                  if (drag.current && e.detail) e.preventDefault()
                }}
              >
                {t('Explore location', 'স্থানটি দেখুন')} <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
          <button
            className="heroArrow prev"
            aria-label={t('Previous destination', 'পূর্ববর্তী স্থান')}
            onClick={() => move(index - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="heroArrow next"
            aria-label={t('Next destination', 'পরবর্তী স্থান')}
            onClick={() => move(index + 1)}
          >
            <ArrowRight />
          </button>
          <div className="herofoot">
            <div className="meter">
              <b>{num(index + 1)}</b>
              <div>
                {slides.map((x, i) => (
                  <button
                    key={x[0]}
                    aria-label={'Go to ' + x[2]}
                    className={i === index ? 'on' : ''}
                    onClick={() => move(i)}
                  />
                ))}
              </div>
              <span>05</span>
            </div>
            <div id="hero-history" />
            <a href="#explore" className="scroll">
              <Mouse size={20} strokeWidth={1.5} />
              {t('Scroll to explore', 'স্ক্রল করুন')}
            </a>
            <Link
              aria-label={t('View on map', 'মানচিত্রে দেখুন')}
              className="position"
              href={'/explore?place=' + id}
            >
              <span>
                {p?.lat.toFixed(3)}° N &nbsp; {p?.lng.toFixed(3)}° E
              </span>
              <svg viewBox="0 0 52 65" height="58" width="49">
                <path d={outline} fill="none" stroke="currentColor" strokeWidth="1" />
                <circle
                  cx={((p?.lng || 90) - 88) * 10}
                  cy={(27 - (p?.lat || 24)) * 10}
                  r="3"
                  fill="currentColor"
                />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
