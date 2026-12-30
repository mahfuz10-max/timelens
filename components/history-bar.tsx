'use client'
import Link from 'next/link'
import { createPortal } from 'react-dom'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, House } from 'lucide-react'
import { useSite } from '@/hooks/site'

type Direction = { back: boolean; forward: boolean }
type Navigation = EventTarget & {
  currentEntry: { index: number }
  entries(): { url?: string }[]
}

// Older WebViews cannot inspect adjacent entries. Mark our own entries only,
// preserving the framework's history state and never guessing from history.length.
let cursor = -1
let last = -1
function fallback(): Direction {
  const marker = history.state?.timeLens
  if (typeof marker === 'number') {
    cursor = marker
    last = Math.max(last, cursor)
    try {
      last = Math.max(last, Number(sessionStorage.getItem('tl:last')) || 0)
    } catch {}
  } else {
    last = ++cursor
    history.replaceState({ ...history.state, timeLens: cursor }, '')
    try {
      sessionStorage.setItem('tl:last', String(last))
    } catch {}
  }
  return { back: cursor > 0, forward: cursor < last }
}
export function HistoryBar() {
  const { t } = useSite()
  const router = useRouter()
  const path = usePathname()
  const params = useSearchParams()
  const [can, set] = useState<Direction>({ back: false, forward: false })
  useEffect(() => {
    const nav = (window as Window & { navigation?: Navigation }).navigation
    const update = () => {
      if (!nav?.currentEntry) return set(fallback())
      // Navigation.entries() only exposes the contiguous same-origin history.
      const i = nav.currentEntry.index
      const list = nav.entries()
      const ours = (n: number) => {
        const url = list[n]?.url
        if (!url) return false
        const { origin, pathname } = new URL(url)
        return origin === location.origin && !pathname.startsWith('/api/')
      }
      set({ back: ours(i - 1), forward: ours(i + 1) })
    }
    // Next writes to history during its insertion effect. Update after the commit.
    const committed = () => queueMicrotask(update)
    update()
    nav?.addEventListener('currententrychange', committed)
    window.addEventListener('popstate', update)
    window.addEventListener('pageshow', update)
    return () => {
      nav?.removeEventListener('currententrychange', committed)
      window.removeEventListener('popstate', update)
      window.removeEventListener('pageshow', update)
    }
  }, [path, params])
  const home = path === '/'
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!home) return
    const target = document.getElementById('hero-history')
    if (!target || !target.parentElement) return
    const observer = new IntersectionObserver(([entry]) => {
      setSlot(entry.isIntersecting ? target : null)
    })
    observer.observe(target.parentElement)
    return () => observer.disconnect()
  }, [home])
  if (home && !can.back && !can.forward) return null
  const controls = (
    <div className={home ? (slot ? 'historyInline' : 'historyDock') : 'historyStrip'}>
      <nav className="historyBar wrap" aria-label={t('Page history', 'আগের ও পরের পৃষ্ঠা')}>
        <button type="button" disabled={!can.back} onClick={() => router.back()}>
          <ArrowLeft size={18} />
          {t('Back', 'পেছনে')}
        </button>
        <button type="button" disabled={!can.forward} onClick={() => router.forward()}>
          {t('Forward', 'সামনে')}
          <ArrowRight size={18} />
        </button>
        {!home && (
          <Link href="/">
            <House size={16} />
            {t('Home', 'হোম')}
          </Link>
        )}
      </nav>
    </div>
  )
  return home && slot ? createPortal(controls, slot) : controls
}
