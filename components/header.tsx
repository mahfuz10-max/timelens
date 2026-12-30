'use client'
import Link from 'next/link'
import { Search, ArrowUpRight, Moon, Sun, ChevronDown, Menu, UserRound, Globe2 } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useSite, request } from '@/hooks/site'
import { Dialog } from './ui/dialog'
import { SearchBox } from '@/features/search'
export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="TimeLens home">
      <img src="/timelens.png" width="48" height="48" alt="" />
      TimeLens
    </Link>
  )
}
function Login() {
  const { account: a, t, ready } = useSite()
  const [sent, S] = useState(''),
    [busy, B] = useState(false),
    [code, C] = useState('')
  async function submit(f: FormData) {
    B(true)
    S('')
    try {
      await request('auth/email', { email: f.get('email'), code: f.get('code') || undefined })
      if (code) location.reload()
      else {
        C(String(f.get('email')))
        S(t('Check your inbox for a six-digit code.', 'ইমেইলে ছয় সংখ্যার কোড দেখুন।'))
      }
    } catch {
      S(
        t(
          'Could not sign in. Check your details or try again later.',
          'সাইন ইন করা যায়নি। পরে আবার চেষ্টা করুন।',
        ),
      )
    } finally {
      B(false)
    }
  }
  return (
    <div className="stack">
      <p>
        {t(
          'Save places, collect photographs and share your own memories of Bangladesh.',
          'স্থান ও ছবি সংরক্ষণ করুন এবং বাংলাদেশের স্মৃতি শেয়ার করুন।',
        )}
      </p>
      {!ready ? (
        <div className="loading" />
      ) : (
        <>
          {a.google && (
            <button
              type="button"
              onClick={() => location.assign(new URL('/api/auth/google', location.href).href)}
              className="btn"
            >
              {t('Continue with Google', 'গুগল দিয়ে চালিয়ে যান')}
            </button>
          )}
          {a.email && (
            <form className="stack" action={submit}>
              <label>
                {t('Email address', 'ইমেইল')}
                <input name="email" type="email" required defaultValue={code} readOnly={!!code} />
              </label>
              {code && (
                <label>
                  {t('Sign-in code', 'কোড')}
                  <input name="code" required pattern="[0-9]{6}" autoComplete="one-time-code" />
                </label>
              )}
              <button className="btn" disabled={busy}>
                {code ? t('Verify code', 'কোড যাচাই') : t('Email me a code', 'কোড পাঠান')}
              </button>
            </form>
          )}
          {!a.email && !a.google && (
            <p className="notice">
              {t(
                'Sign-in is unavailable on this installation. You can still browse the public archive.',
                'এই সাইটে সাইন ইন এখন বন্ধ। উন্মুক্ত সংগ্রহ দেখতে পারবেন।',
              )}
            </p>
          )}
        </>
      )}
      <p role="status">{sent}</p>
    </div>
  )
}
export function Header({ hero = false }: { hero?: boolean }) {
  const { t, bn, setLang, dark, theme, open, panel, account } = useSite()
  const [drop, setDrop] = useState(false)
  const path = usePathname()
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    open('')
    setDrop(false)
  }, [path, open])
  useEffect(() => {
    function close(e: Event) {
      if (!root.current?.contains(e.target as Node)) setDrop(false)
    }
    function esc(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrop(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [])
  const links = [
    ['/explore', t('Explore', 'অনুসন্ধান')],
    ['/timeline', t('Timeline', 'সময়রেখা')],
    ['/archive', t('Archives', 'আর্কাইভ')],
    ['/contribute', t('Contribute', 'অবদান')],
    ['/about', t('About', 'পরিচিতি')],
  ]
  const archives = [
    ['/archive', t('All records', 'সব নথি')],
    ['/photos', t('Photo archive', 'ছবি')],
    ['/videos', t('Video archive', 'ভিডিও')],
    ['/maps', t('Historical maps', 'ঐতিহাসিক মানচিত্র')],
    ['/satellite', t('Satellite time machine', 'স্যাটেলাইট চিত্র')],
    ['/compare', t('Then & now', 'তখন ও এখন')],
  ]
  const link = ([url, name]: string[]) => (
    <Link
      key={url}
      href={url}
      onClick={() => {
        setDrop(false)
        open('')
      }}
      aria-current={path === url ? 'page' : undefined}
    >
      {name}
    </Link>
  )
  const sign = account.user ? (
    <Link className="sign" href="/profile">
      <UserRound size={17} />
      {t('Profile', 'প্রোফাইল')}
    </Link>
  ) : (
    <button className="sign" onClick={() => open('login')}>
      {t('Sign in', 'সাইন ইন')}
    </button>
  )
  const mode = (
    <button className="icon" title={t('Switch theme', 'থিম পরিবর্তন')} onClick={theme}>
      {dark ? <Sun /> : <Moon />}
    </button>
  )
  const language = (
    <button className="language" aria-label={bn ? 'English' : 'বাংলা'} onClick={setLang}>
      <Globe2 size={18} />
      {bn ? 'বাং' : 'EN'}
    </button>
  )
  return (
    <>
      <header ref={root} className={'header ' + (hero ? 'heroNav' : '')}>
        <Logo />
        <nav>
          {links.map((l, i) =>
            i !== 2 ? (
              link(l)
            ) : (
              <div className="drop" key="archive">
                <button aria-expanded={drop} onClick={() => setDrop(!drop)}>
                  {l[1]}
                  <ChevronDown size={14} />
                </button>
                {drop && <div className="popover">{archives.map(link)}</div>}
              </div>
            ),
          )}
        </nav>
        <div className="actions">
          <button onClick={() => open('search')} aria-label={t('Search', 'খুঁজুন')} className="icon">
            <Search />
          </button>
          <span className="sep" />
          {language}
          {mode}
          {sign}
          <button className="hamb icon" aria-label="Menu" onClick={() => open('menu')}>
            <Menu />
          </button>
        </div>
      </header>
      {panel && (
        <Dialog
          title={
            panel === 'menu'
              ? t('Menu', 'মেনু')
              : panel === 'login'
                ? t('Sign in to TimeLens', 'সাইন ইন করুন')
                : hero
                  ? t('Travel Through Time, One Place at a Time.', 'একটি করে স্থান, সময়ের পথে যাত্রা।')
                  : t('Search TimeLens', 'খুঁজুন')
          }
          close={() => open('')}
        >
          {panel === 'search' ? (
            <>
              <SearchBox modal />
              {hero && (
                <Link href="/explore" className="textlink">
                  {t('Explore Bangladesh', 'বাংলাদেশ ঘুরে দেখুন')} ↗
                </Link>
              )}
              <Link onClick={() => open('')} className="searchPreview" href="/compare">
                <img src="/images/ky38.webp" alt="" />
                <img src="/images/ky2.webp" alt="" />
                <span>{t('Then & now', 'তখন ও এখন')} · 1975 — 2015 ↗</span>
              </Link>
            </>
          ) : panel === 'login' ? (
            <Login />
          ) : (
            <div className="menu">
              {[['/', t('Home', 'হোম')], ...links.filter((_, i) => i !== 2), ...archives].map(link)}
              <div className="actions">
                {language}
                {mode}
                {sign}
              </div>
            </div>
          )}
        </Dialog>
      )}
    </>
  )
}
export function Footer() {
  const { t } = useSite()
  return (
    <footer>
      <div className="wrap">
        <div className="between">
          <Logo />
          <a href="#top">{t('Back to top', 'উপরে ফিরুন')} ↑</a>
        </div>
        <div className="footlinks">
          {Object.entries({
            about: t('About', 'পরিচিতি'),
            sources: t('Data sources & credits', 'উৎস ও স্বীকৃতি'),
            privacy: t('Privacy', 'গোপনীয়তা'),
            terms: t('Terms', 'শর্তাবলি'),
            contact: t('Contact & copyright', 'যোগাযোগ ও কপিরাইট'),
            contribute: t('Contribute', 'অবদান'),
          }).map(([u, n]) => (
            <Link key={u} href={'/' + u}>
              {n}
            </Link>
          ))}
          {process.env.NEXT_PUBLIC_GITHUB_URL && (
            <a href={process.env.NEXT_PUBLIC_GITHUB_URL}>
              GitHub <ArrowUpRight size={14} />
            </a>
          )}
        </div>
        <p>
          {t(
            'TimeLens · Open-source software. Media rights remain with the credited creators.',
            'টাইমলেন্স · উন্মুক্ত সোর্স সফটওয়্যার। ছবির স্বত্ব নিজ নিজ স্রষ্টার।',
          )}
        </p>
        <a
          href="https://itsmahfuz.site/"
          lang="en"
          className="mt-3 inline-block text-xs underline-offset-4 hover:underline focus-visible:underline"
        >
          Developed by Mustafizur Rahman Mahfuz
        </a>
      </div>
    </footer>
  )
}
