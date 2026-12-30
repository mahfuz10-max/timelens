'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSite, request } from '@/hooks/site'
import { districtNames, href } from '@/data/places'
import { Grid, Save } from './archive'
import { Atlas } from './explorer'
function Gate({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const { account, ready, t, open } = useSite()
  if (!ready) return <div className="loading" />
  if (!account.user)
    return (
      <div className="stack">
        <p>{t('Sign in to continue.', 'চালিয়ে যেতে সাইন ইন করুন।')}</p>
        <button className="btn" onClick={() => open('login')}>
          {t('Sign in', 'সাইন ইন')}
        </button>
      </div>
    )
  if (admin && account.user.role !== 'admin')
    return <p>{t('Administrator access required.', 'প্রশাসকের অনুমতি প্রয়োজন।')}</p>
  return children
}
export function Contribute({ place, record }: { place?: string; record?: string }) {
  const { t, data, account, label } = useSite()
  const p = data.places.find((p) => p.id === (place || data.records.find((r) => r.id === record)?.place))
  const [district, D] = useState(p?.district || ''),
    [pin, P] = useState<number[]>([]),
    [kind, K] = useState(record ? 'correction' : 'photo'),
    [msg, M] = useState(''),
    [busy, B] = useState(false),
    [done, S] = useState(false)
  const types = {
    photo: t('Historical photograph', 'ঐতিহাসিক ছবি'),
    modern: t('Recent photograph', 'সাম্প্রতিক ছবি'),
    map: t('Historical map', 'ঐতিহাসিক মানচিত্র'),
    document: t('Document', 'দলিল'),
    video: t('Authorized video link', 'অনুমোদিত ভিডিও লিংক'),
    memory: t('Local memory', 'স্থানীয় স্মৃতি'),
    correction: t('Correction', 'সংশোধন'),
  }
  async function submit(form: HTMLFormElement) {
    const body = new FormData(form)
    B(true)
    M('')
    try {
      const f = body.get('file')
      if (f instanceof File && f.size > 3500000) {
        M(t('The image must be under 3.5 MB.', 'ছবি ৩.৫ এমবির মধ্যে রাখুন।'))
        return
      }
      await request('contributions', body)
      S(true)
      window.scrollTo(0, 0)
    } catch (e) {
      M(t('Could not submit. ', 'পাঠানো যায়নি। ') + (e as Error).message)
    } finally {
      B(false)
    }
  }
  return (
    <section className="section wrap stack">
      <div className="kicker">{t('Community archive', 'জনগণের আর্কাইভ')}</div>
      <h2>{t('Contribute a memory', 'স্মৃতি যোগ করুন')}</h2>
      <p>
        {t(
          'We review every submission for location, date and rights before publication. Submit only material you own or have permission to share.',
          'প্রকাশের আগে প্রতিটি নথির স্থান, তারিখ ও স্বত্ব যাচাই করি। শুধু নিজের বা অনুমতি পাওয়া উপকরণ দিন।',
        )}
      </p>
      <Gate>
        {done ? (
          <div className="notice">
            {t('Thank you. Your submission is pending review.', 'ধন্যবাদ। আপনার অবদান যাচাই করা হবে।')}{' '}
            <Link className="textlink" href="/profile">
              {t('View submissions', 'জমা দেখুন')}
            </Link>
          </div>
        ) : (
          <form
            className="two formPanel"
            onSubmit={(e) => {
              e.preventDefault()
              submit(e.currentTarget)
            }}
          >
            <div className="stack">
              <label>
                {t('Content type', 'বিষয়')}
                <select name="type" value={kind} onChange={(e) => K(e.target.value)}>
                  {Object.entries(types).map(([k, v]) => (
                    <option value={k} key={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('Title', 'শিরোনাম')}
                <input name="title" required maxLength={220} />
              </label>
              <label>
                {t('Description', 'বিবরণ')}
                <textarea name="description" minLength={5} maxLength={4000} required />
              </label>
              <label>
                {t('Estimated date or period', 'আনুমানিক তারিখ বা সময়')}
                <input name="date" maxLength={80} />
              </label>
              <label>
                {t('District', 'জেলা')}
                <select
                  required
                  name="district"
                  value={district}
                  onChange={(e) => {
                    D(e.target.value)
                    P([])
                  }}
                >
                  <option value="">—</option>
                  {districtNames.map((d) => (
                    <option key={d.id} value={d.id}>
                      {label(d)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('Upazila', 'উপজেলা')}
                <select key={district} name="upazila" defaultValue={p?.upazila || p?.id}>
                  <option value="">—</option>
                  {data.places
                    .filter((x) => x.district === district && x.kind === 'upazila')
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {label(x)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                {t('Specific location', 'নির্দিষ্ট স্থান')}
                <input name="location" maxLength={180} defaultValue={p?.name} />
              </label>
              <p>
                {t('Select a point on the map if known.', 'জানা থাকলে মানচিত্রে স্থান চিহ্নিত করুন।')}{' '}
                {pin.join(', ')}
              </p>
              <Atlas selected={districtNames.find((d) => d.id === district)} pin={(a, b) => P([a, b])} />
              <input name="lat" type="hidden" value={pin[0] || ''} />
              <input name="lng" type="hidden" value={pin[1] || ''} />
            </div>
            <div className="stack">
              <label>
                {t('Photographer or creator', 'আলোকচিত্রী বা স্রষ্টা')}
                <input name="creator" maxLength={200} />
              </label>
              <label>
                {t('Source or authorized video URL', 'উৎস বা অনুমোদিত ভিডিও লিংক')}
                <input
                  name="source"
                  type="url"
                  placeholder="https://"
                  pattern="https://.*"
                  required={
                    kind === 'video' || (!account.uploads && !['memory', 'correction'].includes(kind))
                  }
                />
              </label>
              {kind !== 'video' &&
                (account.uploads ? (
                  <label>
                    {t('Upload a JPEG, PNG or WebP image up to 3.5 MB', 'ছবি আপলোড করুন, সর্বোচ্চ ৩.৫ এমবি')}
                    <input name="file" type="file" accept="image/jpeg,image/png,image/webp" />
                  </label>
                ) : (
                  <p className="notice">
                    {t(
                      'File storage is not connected. For media, provide a public source link for review.',
                      'ফাইল সংরক্ষণ চালু নেই। ছবির জন্য উন্মুক্ত লিংক দিন।',
                    )}
                  </p>
                ))}
              <label>
                {t('Copyright owner or license', 'স্বত্বাধিকারী বা লাইসেন্স')}
                <input name="rights" required maxLength={220} />
              </label>
              <label>
                {t('Permission details', 'অনুমতির বিবরণ')}
                <textarea name="permission" minLength={4} maxLength={4000} required />
              </label>
              <label>
                {t('Related information or record ID', 'অতিরিক্ত তথ্য বা নথির নম্বর')}
                <textarea name="related" maxLength={4000} defaultValue={record} />
              </label>
              <label className="flex items-start gap-3">
                <input type="checkbox" name="consent" required value="yes" />
                {t(
                  'I confirm these details are accurate to my knowledge and grant TimeLens permission to display this contribution under the stated terms.',
                  'আমার জানামতে তথ্য সঠিক। উল্লিখিত শর্তে প্রদর্শনের অনুমতি দিচ্ছি।',
                )}
              </label>
              <Link className="textlink" href="/terms">
                {t('Submission terms', 'অবদানের শর্ত')}
              </Link>
              <button className="btn" disabled={busy}>
                {t('Submit for review', 'পর্যালোচনার জন্য পাঠান')}
              </button>
              <p role="status">{msg}</p>
            </div>
          </form>
        )}
      </Gate>
    </section>
  )
}
type Submission = { id: string; title: string; status: string; note?: string }
type Collection = { id: string; name: string; records: string[] }
export function Profile() {
  const {
    account: { user, bookmarks },
    refresh,
    data,
    t,
    label,
    notify,
    title,
  } = useSite()
  const [subs, S] = useState<Submission[]>([]),
    [cols, C] = useState<Collection[]>([])
  const [version, V] = useState(0)
  useEffect(() => {
    if (user) {
      request('contributions')
        .then(S)
        .catch(() => {})
      request('collections')
        .then(C)
        .catch(() => {})
    }
  }, [user, version])
  async function update(path: string, body: unknown, del = false) {
    try {
      await request(path, body, del ? 'DELETE' : 'POST')
      if ((del && path === 'account') || path === 'auth/logout') {
        localStorage.removeItem('recent')
        location.assign(new URL('/', location.href).href)
        return
      }
      refresh()
      V((v) => v + 1)
      notify(t('Updated', 'হালনাগাদ হয়েছে'))
    } catch {
      notify(t('Update failed', 'হালনাগাদ করা যায়নি'))
    }
  }
  const items = (ids: string[]) => (
    <>
      <div className="row">
        {data.places
          .filter((p) => ids.includes(p.id))
          .map((p) => (
            <div className="row" key={p.id}>
              <Link className="textlink" href={href(p)}>
                {label(p)}
              </Link>
              <Save id={p.id} />
            </div>
          ))}
      </div>
      <Grid rows={data.records.filter((r) => ids.includes(r.id))} />
    </>
  )
  return (
    <section className="section wrap stack">
      <h2>{t('My TimeLens', 'আমার টাইমলেন্স')}</h2>
      <Gate>
        {user && (
          <>
            <div className="row">
              <p>
                {user.name} · {user.email}
              </p>
              {user.role === 'admin' && (
                <Link href="/admin" className="btn">
                  {t('Administration', 'প্রশাসন')}
                </Link>
              )}
              <button className="textlink" onClick={() => update('auth/logout', {})}>
                {t('Sign out', 'সাইন আউট')}
              </button>
            </div>
            <h3>{t('Bookmarks', 'সংরক্ষিত')}</h3>
            {bookmarks.length ? (
              items(bookmarks)
            ) : (
              <Link className="textlink" href="/archive">
                {t('Browse the archive', 'সংগ্রহ দেখুন')}
              </Link>
            )}
            <h3>{t('Personal collections', 'ব্যক্তিগত সংগ্রহ')}</h3>
            <form
              className="row"
              action={(f) => update('collections', { name: f.get('name'), records: f.getAll('record') })}
            >
              <input
                className="max-w-sm"
                name="name"
                required
                placeholder={t('Collection name', 'সংগ্রহের নাম')}
              />
              {bookmarks.map((id) => (
                <label key={id} className="row">
                  <input name="record" value={id} type="checkbox" />
                  {data.records.find((x) => x.id === id)
                    ? title(data.records.find((x) => x.id === id)!)
                    : label(data.places.find((p) => p.id === id))}
                </label>
              ))}
              <button className="btn">{t('Create collection', 'সংগ্রহ তৈরি')}</button>
            </form>
            {cols.map((c) => (
              <details key={c.id}>
                <summary>
                  {c.name} ({c.records.length})
                </summary>
                {items(c.records)}
                <div className="row">
                  <button
                    onClick={() =>
                      update('collections', { ...c, records: [...new Set([...c.records, ...bookmarks])] })
                    }
                  >
                    {t('Add current bookmarks', 'সব বুকমার্ক যোগ করুন')}
                  </button>
                  <button onClick={() => update('collections', c, true)}>
                    {t('Delete collection', 'সংগ্রহ মুছুন')}
                  </button>
                </div>
              </details>
            ))}
            <h3>{t('Submissions', 'অবদান')}</h3>
            {subs.map((s) => (
              <div className="notice" key={s.id}>
                {s.title} · {s.status} {s.note}{' '}
                {s.status === 'correction' && (
                  <Link className="textlink" href={'/contribute?record=' + s.id}>
                    {t('Send correction', 'সংশোধন পাঠান')}
                  </Link>
                )}
              </div>
            ))}
            <Link href="/contribute" className="textlink">
              {t('New submission', 'নতুন অবদান')}
            </Link>
            <h3>{t('Search history', 'অনুসন্ধানের ইতিহাস')}</h3>
            <div className="row types">
              {user.history.map((s) => (
                <Link key={s} href={'/search?q=' + encodeURIComponent(s)}>
                  {s}
                </Link>
              ))}
              <button
                className="textlink"
                onClick={() => {
                  localStorage.removeItem('recent')
                  update('history', { query: '' })
                }}
              >
                {t('Clear history', 'ইতিহাস মুছুন')}
              </button>
            </div>
            <h3>{t('Account settings', 'অ্যাকাউন্ট সেটিংস')}</h3>
            <form className="row" action={(f) => update('account', { name: f.get('name') })}>
              <input aria-label="Name" className="max-w-xs" name="name" defaultValue={user.name} required />
              <button className="btn">{t('Save name', 'নাম সংরক্ষণ')}</button>
            </form>
            <button
              className="textlink"
              onClick={() => {
                if (
                  prompt(
                    t(
                      'Type DELETE to permanently delete your account. Public records stay in the archive.',
                      'অ্যাকাউন্ট মুছতে DELETE লিখুন। প্রকাশিত নথি থাকবে।',
                    ),
                  ) === 'DELETE'
                )
                  update('account', { confirmation: 'DELETE' }, true)
              }}
            >
              {t('Delete account', 'অ্যাকাউন্ট মুছুন')}
            </button>
          </>
        )}
      </Gate>
    </section>
  )
}
export { Gate }
