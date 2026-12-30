'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { Catalog, Account, Place, Entry } from '@/types'
import { library } from '@/data/catalog'
export type Translate = (en: string, bn: string) => string
type Panel = 'search' | 'login' | 'menu' | ''
const defaultAccount: Account = {
  user: null,
  bookmarks: [],
  email: false,
  google: false,
  uploads: false,
  database: false,
}
type State = {
  bn: boolean
  dark: boolean
  setLang: () => void
  theme: () => void
  t: Translate
  label: (p?: Place) => string
  title: (r: Entry) => string
  panel: Panel
  open: (p: Panel) => void
  account: Account
  refresh: () => void
  ready: boolean
  data: Catalog
  notify: (s: string) => void
}
const Context = createContext<State>(null!)
export function useSite() {
  return useContext(Context)
}
export async function request(path: string, body?: unknown, method = body ? 'POST' : 'GET') {
  const form = body instanceof FormData
  const res = await fetch('/api/' + path, {
    method,
    headers: form ? {} : { 'Content-Type': 'application/json' },
    body: form ? body : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({ error: 'Service unavailable' }))
  if (!res.ok) throw Error(data.error || 'Please try again')
  return data
}
export function Provider({ children }: { children: React.ReactNode }) {
  const [bn, B] = useState(false),
    [dark, D] = useState(false),
    [panel, open] = useState<Panel>(''),
    [account, A] = useState(defaultAccount),
    [ready, R] = useState(false),
    [data, C] = useState<Catalog>(library),
    [msg, notify] = useState('')
  const refresh = useCallback(() => {
    request('account')
      .then(A)
      .catch(() => {})
      .finally(() => R(true))
    request('catalog')
      .then(C)
      .catch(() => C({ ...library, offline: true }))
  }, [])
  useEffect(() => {
    B(localStorage.lang === 'bn')
    D(localStorage.theme === 'dark')
    refresh()
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        open('search')
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [refresh])
  useEffect(() => {
    document.documentElement.lang = bn ? 'bn' : 'en'
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [bn, dark])
  useEffect(() => {
    if (msg) {
      const id = setTimeout(() => notify(''), 3800)
      return () => clearTimeout(id)
    }
  }, [msg])
  const t: Translate = useCallback((a, b) => (bn ? b : a), [bn])
  return (
    <Context.Provider
      value={{
        bn,
        dark,
        t,
        label: (p) => (p ? (bn && p.bn) || p.name : t('Bangladesh', 'বাংলাদেশ')),
        title: (r) => (bn && r.bn) || r.title,
        theme() {
          localStorage.theme = dark ? 'light' : 'dark'
          D(!dark)
        },
        setLang() {
          localStorage.lang = bn ? 'en' : 'bn'
          B(!bn)
        },
        panel,
        open,
        account,
        refresh,
        ready,
        data,
        notify,
      }}
    >
      {data.offline && (
        <div role="status" className="notice">
          {t(
            'Only the bundled collection is available. Database temporarily offline.',
            'শুধু সংযুক্ত সংগ্রহ দেখানো হচ্ছে। ডাটাবেস এখন বন্ধ।',
          )}
        </div>
      )}
      {children}
      {msg && (
        <div role="status" className="toast">
          {msg}
        </div>
      )}
    </Context.Provider>
  )
}
