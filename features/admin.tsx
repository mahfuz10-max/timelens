'use client'
import { useState, useEffect } from 'react'
import { Gate } from './account'
import { request, useSite } from '@/hooks/site'
import { districtNames } from '@/data/places'
import { belongs } from '@/data/catalog'
type Row = Record<string, string>
type Summary = { queue: Row[]; logs: Row[]; people: Row[]; complaints: Row[]; stats: Row[] }
export function Admin() {
  const { t } = useSite()
  return (
    <section className="section wrap stack admin">
      <h2>{t('Archive administration', 'আর্কাইভ প্রশাসন')}</h2>
      <Gate admin>
        <Console />
      </Gate>
    </section>
  )
}
function Console() {
  const { data, refresh, t, notify, label, account } = useSite()
  const [info, I] = useState<Summary>(),
    [tab, T] = useState('queue'),
    [version, V] = useState(0)
  const [kind, K] = useState('record'),
    [editor, E] = useState(''),
    [review, R] = useState(''),
    [msg, M] = useState('')
  useEffect(() => {
    request('admin')
      .then(I)
      .catch(() => M(t('Could not load administration', 'তথ্য পাওয়া যায়নি')))
  }, [version, t])
  async function act(action: string, target: string, note = '', payload?: unknown, f?: FormData) {
    try {
      await request('admin', {
        kind,
        target,
        action,
        note,
        payload,
        rightsChecked: !!f?.get('rights'),
        locationChecked: !!f?.get('location'),
      })
      refresh()
      V((v) => v + 1)
      E('')
      R('')
      M('')
      notify(t('Changes saved', 'সংরক্ষিত'))
    } catch (e) {
      M((e as Error).message)
    }
  }
  function edit(obj: unknown) {
    E(JSON.stringify(obj, null, 2))
    M('')
    T('catalog')
  }
  function reviewEntry(r: Row) {
    K('record')
    R(r.id)
    edit({
      id: r.id,
      title: r.title,
      description: r.description,
      type: r.type === 'modern' ? 'photo' : r.type === 'correction' ? 'memory' : r.type,
      verified: false,
      place: r.upazila || r.district,
      lat: r.lat,
      lng: r.lng,
      date: r.date || undefined,
      precision: 'unknown',
      creator: r.creator || undefined,
      license: r.rights,
      image: r.image,
      source: 'TimeLens community',
      url: r.source || '',
      media: r.type === 'video' && /youtube\.com|youtu\.be/.test(r.source) ? r.source : undefined,
    })
  }
  if (!info) return <p>{msg || '…'}</p>
  const { queue, people, complaints, logs, stats } = info
  const entries: { [k: string]: { id: string }[] } = {
    record: data.records,
    place: data.places,
    source: data.sources,
    pair: data.pairs,
  }
  const tabs = {
    queue: t('Contributions', 'অবদান'),
    catalog: t('Catalog editor', 'সম্পাদনা'),
    people: t('Users', 'সদস্য'),
    complaints: t('Rights', 'স্বত্ব'),
    stats: t('Coverage & searches', 'সংগ্রহ ও অনুসন্ধান'),
    logs: t('Moderation history', 'পর্যালোচনা'),
  }
  return (
    <>
      <p>
        {data.records.length} {t('records', 'নথি')} · {data.records.filter((r) => r.verified).length}{' '}
        {t('verified', 'যাচাইকৃত')} · {queue.filter((r) => r.status === 'pending').length}{' '}
        {t('pending', 'অপেক্ষমাণ')} · {queue.filter((r) => r.status === 'published').length}{' '}
        {t('published contributions', 'প্রকাশিত অবদান')}
      </p>
      <div className="tabs">
        {Object.entries(tabs).map(([k, v]) => (
          <button key={k} aria-pressed={tab === k} onClick={() => T(k)}>
            {v}
          </button>
        ))}
      </div>
      {msg && <p role="alert">{msg}</p>}
      {tab === 'catalog' ? (
        <div className="stack">
          <div className="row">
            <select
              aria-label="Catalog"
              value={kind}
              onChange={(e) => {
                K(e.target.value)
                E('')
                R('')
              }}
            >
              {Object.keys(entries).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <select
              className="max-w-md"
              aria-label="Choose item"
              value=""
              onChange={(e) => {
                R('')
                edit(entries[kind].find((x) => x.id === e.target.value))
              }}
            >
              <option value="" disabled>
                {t('Edit existing', 'সম্পাদনা করুন')}
              </option>
              {entries[kind].map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id} · {('title' in item ? item.title : 'name' in item ? item.name : '') as string}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                R('')
                edit({ ...entries[kind][0], id: '' })
              }}
            >
              {t('New from template', 'নমুনা থেকে নতুন')}
            </button>
          </div>
          {editor && (
            <form
              className="stack"
              key={review}
              onSubmit={(e) => {
                e.preventDefault()
                try {
                  const obj = JSON.parse(editor)
                  if (review && obj.id !== review) throw Error()
                  act(review ? 'approve' : 'publish', obj.id, '', obj, new FormData(e.currentTarget))
                } catch {
                  M('Check JSON and identifier')
                }
              }}
            >
              <label>
                {t('Metadata · JSON', 'তথ্য · JSON')}
                <textarea value={editor} onChange={(e) => E(e.target.value)} required />
              </label>
              {['record', 'pair'].includes(kind) && (
                <label className="row">
                  <input name="location" type="checkbox" required />
                  {t(
                    'I verified the location, dates and any alignment.',
                    'স্থান, তারিখ ও তুলনা যাচাই করেছি।',
                  )}
                </label>
              )}
              {kind === 'record' && (
                <label className="row">
                  <input name="rights" type="checkbox" required />
                  {t(
                    'I verified attribution and permission for all displayed media.',
                    'মাধ্যমের স্বত্ব ও অনুমতি যাচাই করেছি।',
                  )}
                </label>
              )}
              <button className="btn">
                {review
                  ? t('Approve and publish', 'অনুমোদন ও প্রকাশ')
                  : t('Publish changes', 'পরিবর্তন প্রকাশ')}
              </button>
              {!review && (
                <div className="row">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Remove from publication?')) act('remove', JSON.parse(editor).id)
                    }}
                  >
                    {t('Unpublish', 'প্রকাশ বন্ধ')}
                  </button>
                  {kind === 'record' && (
                    <button
                      type="button"
                      onClick={() => {
                        const keep = prompt('ID of the duplicate to keep')
                        if (keep) act('merge', JSON.parse(editor).id, keep)
                      }}
                    >
                      {t('Merge duplicate', 'একত্র করুন')}
                    </button>
                  )}
                </div>
              )}
            </form>
          )}
          {kind === 'source' &&
            data.sources.map((s) => (
              <p key={s.id}>
                {s.name} · {s.enabled ? s.mode : 'disabled'}
              </p>
            ))}
        </div>
      ) : tab === 'stats' ? (
        districtNames.map((p) => (
          <div className="between" key={p.id}>
            {label(p)}{' '}
            <span>
              {data.records.filter((r) => belongs(r, p) && r.verified).length} {t('verified', 'যাচাইকৃত')} ·{' '}
              {stats.find((s) => s.id === p.id)?.count || 0} {t('direct searches', 'অনুসন্ধান')}
            </span>
          </div>
        ))
      ) : (
        (tab === 'queue'
          ? queue
          : tab === 'people'
            ? people
            : tab === 'complaints'
              ? complaints
              : logs
        ).map((row) => (
          <div className="adminItem stack" key={row.id}>
            <pre>{JSON.stringify(row, null, 2)}</pre>
            {tab === 'queue' && ['pending', 'correction'].includes(row.status) && (
              <div className="row">
                {row.image && (
                  <a href={row.image} rel="noreferrer" target="_blank">
                    Review image ↗
                  </a>
                )}
                <button onClick={() => reviewEntry(row)}>{t('Review metadata', 'তথ্য যাচাই')}</button>
                {['correct', 'decline'].map((action) => (
                  <button
                    key={action}
                    onClick={() => {
                      const note = prompt('Message to contributor')
                      if (note) act(action, row.id, note)
                    }}
                  >
                    {action === 'correct'
                      ? t('Request corrections', 'সংশোধন চাই')
                      : t('Reject', 'প্রত্যাখ্যান')}
                  </button>
                ))}
              </div>
            )}
            {tab === 'people' && row.id !== account.user?.id && (
              <div className="row">
                {['member', 'admin', 'disabled'].map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      if (confirm(row.email + ' → ' + r + '?')) act('role', row.id, r)
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}
            {tab === 'complaints' && row.status !== 'resolved' && (
              <button
                onClick={() => {
                  const note = prompt('Resolution')
                  if (note) act('resolve', row.id, note)
                }}
              >
                {t('Resolve', 'সমাধান')}
              </button>
            )}
          </div>
        ))
      )}
    </>
  )
}
