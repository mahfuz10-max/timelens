'use client'
import Link from 'next/link'
import { useState } from 'react'
import { request, useSite } from '@/hooks/site'
import { Credit } from './viewers'
export function Info({ page, record }: { page: string; record?: string }) {
  const { data, t, account } = useSite()
  const [msg, M] = useState('')
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <section className="section wrap stack prose">
      <div className="kicker">TimeLens</div>
      {page === 'about' && (
        <>
          <h1>{t('Travel Through Time, One Place at a Time.', 'একটি করে স্থান, সময়ের পথে যাত্রা।')}</h1>
          <p>{t('Explore the Past. Experience the Present.', 'অতীত ঘুরে দেখুন, বর্তমানকে অনুভব করুন।')}</p>
          <p>
            {t(
              'TimeLens brings photographs, maps and local accounts of Bangladesh together around the places they describe. Look up a district in Bengali or English, trace the railway across the Padma, or compare the columns of Puthia Palace four decades apart.',
              'বাংলাদেশের ছবি, মানচিত্র ও স্থানীয় স্মৃতিকে স্থানভিত্তিকভাবে সাজিয়েছে টাইমলেন্স। বাংলা বা ইংরেজিতে জেলা খুঁজুন, পদ্মার রেলপথ দেখুন বা চার দশকের ব্যবধানে পুঠিয়া প্রাসাদের স্তম্ভগুলো মিলিয়ে নিন।',
            )}
          </p>
          <Link className="btn" href="/explore">
            {t('Explore Bangladesh', 'বাংলাদেশ ঘুরে দেখুন')}
          </Link>
          <h3>{t('How to read the archive', 'আর্কাইভ পড়ার নিয়ম')}</h3>
          <p>
            {t(
              'Verified means the record was checked against the linked source. Discovered items are search leads. District coordinates are representative points, not camera positions. Access to a record does not grant reproduction rights.',
              'যাচাইকৃত নথি সংযুক্ত উৎসের সাথে মিলিয়ে দেখা হয়েছে। বাইরের সংগ্রহের ফল প্রাথমিক তথ্য। জেলার স্থানাঙ্ক প্রতিনিধিত্বমূলক। নথি দেখার সুযোগ পুনঃপ্রকাশের অনুমতি দেয় না।',
            )}
          </p>
          <Link href="/sources">{t('Sources & credits', 'উৎস ও স্বীকৃতি')}</Link>
        </>
      )}
      {page === 'sources' && (
        <>
          <h2>{t('Sources & credits', 'উৎস ও স্বীকৃতি')}</h2>
          <p>
            {t(
              'Search connections use public metadata. Reference collections open at their official sites. Images are resized, compressed and sometimes cropped for display under their individual licenses.',
              'অনুসন্ধানে উন্মুক্ত তথ্য ব্যবহার করা হয়। অন্যান্য সংগ্রহ তাদের নিজস্ব সাইটে খুলবে। প্রতিটি ছবির নিজস্ব লাইসেন্স প্রযোজ্য।',
            )}
          </p>
          {data.sources
            .filter((s) => s.enabled)
            .map((s) => (
              <div key={s.id} className="between">
                <a target="_blank" rel="noreferrer" href={s.url}>
                  {s.name} ↗
                </a>
                <small>
                  {s.mode === 'api' ? t('Search API', 'অনুসন্ধান এপিআই') : t('Reference', 'তথ্যসূত্র')}
                </small>
              </div>
            ))}
          <p>
            {t(
              'Boundaries simplified from BBS / OCHA COD-AB Bangladesh, CC BY-IGO. Bengali names from Nuhil Mehdy’s Bangladesh Geocode (MIT). Street map © OpenStreetMap contributors. Satellite scenes from NASA EOSDIS GIBS.',
              'সীমানা বিবিএস ও ওচা থেকে সরলীকৃত। বাংলা নাম Bangladesh Geocode। পথনকশা OpenStreetMap ও উপগ্রহ চিত্র NASA GIBS।',
            )}
          </p>
          <h3>{t('Media credits', 'মাধ্যমের স্বীকৃতি')}</h3>
          {data.records
            .filter((r) => r.image)
            .map((r) => (
              <div key={r.id}>
                <Link href={'/record/' + r.id}>
                  {r.title} · {r.date || r.year}
                </Link>
                <br />
                <Credit r={r} />
              </div>
            ))}
        </>
      )}
      {page === 'privacy' && (
        <>
          <h2>{t('Privacy', 'গোপনীয়তা')}</h2>
          <p>
            {t(
              'Your device stores recent searches, language and colour preferences. Sign-in sets a session cookie for up to 14 days. We store your email, profile, bookmarks, collections, last 15 searches and submissions. Administrators see counts by place.',
              'সাম্প্রতিক অনুসন্ধান, ভাষা ও রং আপনার ডিভাইসে থাকে। সাইন ইন কুকি ১৪ দিন থাকে। ইমেইল, প্রোফাইল, সংরক্ষিত নথি, শেষ ১৫টি অনুসন্ধান ও জমা দেওয়া তথ্য রাখা হয়।',
            )}
          </p>
          <p>
            {t(
              'Search terms may be sent to Wikimedia, Wikidata and Internet Archive. External maps, hosted media and embeds contact their providers. We cache searches for up to one day. Uploaded images are hosted by Cloudinary and may be accessible by direct URL. Do not submit confidential material.',
              'অনুসন্ধানের শব্দ উইকিমিডিয়া, উইকিডাটা ও ইন্টারনেট আর্কাইভে পাঠানো হতে পারে। অনুসন্ধান একদিন পর্যন্ত রাখা হয়। আপলোড করা ছবি সরাসরি লিংকে দেখা যেতে পারে। গোপন তথ্য দেবেন না।',
            )}
          </p>
          <p>
            {t(
              'Delete your account or clear history in your profile. Submissions are detached from the account. The archive retains rights records and moderation history. For removal, send a copyright request.',
              'প্রোফাইলে অ্যাকাউন্ট বা অনুসন্ধান মুছতে পারবেন। নথি ও পর্যালোচনার তথ্য সংরক্ষিত থাকবে। অপসারণের জন্য আবেদন করুন।',
            )}
          </p>
        </>
      )}
      {page === 'terms' && (
        <>
          <h2>{t('Terms of use', 'ব্যবহারের শর্ত')}</h2>
          <p>
            {t(
              'The MIT license applies to the software. Photographs, articles, maps and film retain separate rights. Check the original source and credit the creator before reuse. The archive is a research aid. Consult the source for authoritative evidence.',
              'এমআইটি লাইসেন্স শুধু সফটওয়্যারের জন্য। ছবি, লেখা, মানচিত্র ও ভিডিওর নিজস্ব স্বত্ব আছে। পুনর্ব্যবহারের আগে মূল উৎস দেখুন এবং স্রষ্টার নাম উল্লেখ করুন।',
            )}
          </p>
          <p>
            {t(
              'Contribute material you may lawfully share, with consent from identifiable people where required. You retain ownership and grant nonexclusive permission to store and display the material on the terms you specify. We may reject or remove submissions.',
              'অনুমতিসহ বৈধ উপকরণ দিন। মালিকানা আপনার থাকে। নির্দিষ্ট শর্তে সংরক্ষণ ও প্রদর্শনের অনুমতি দেন। আমরা নথি সরাতে পারি।',
            )}
          </p>
        </>
      )}
      {page === 'contact' && (
        <>
          <h2>{t('Contact & copyright', 'যোগাযোগ ও কপিরাইট')}</h2>
          <p>
            {t(
              'To request a correction or removal, identify the record, your relationship to it, the rights concerned and the action you request. A moderator can withdraw the record during review.',
              'সংশোধন বা অপসারণের জন্য নথি, আপনার সম্পর্ক, স্বত্ব ও অনুরোধ সম্পর্কে লিখুন। পর্যালোচনার সময় নথি সরানো যেতে পারে।',
            )}
          </p>
          {contact && <a href={'mailto:' + contact}>{contact}</a>}
          {account.database ? (
            <form
              className="stack"
              action={async (f) => {
                try {
                  await request('complaints', Object.fromEntries(f))
                  M(t('Request received.', 'আবেদন গৃহীত।'))
                } catch {
                  M(t('Unable to submit. Try again later.', 'আবার চেষ্টা করুন।'))
                }
              }}
            >
              <label>
                {t('Name', 'নাম')}
                <input name="name" required />
              </label>
              <label>
                {t('Email', 'ইমেইল')}
                <input type="email" name="email" required />
              </label>
              <label>
                {t('Record ID or URL', 'নথির নম্বর বা লিংক')}
                <input name="record" required defaultValue={record} />
              </label>
              <label>
                {t('Request', 'আবেদন')}
                <textarea name="reason" minLength={10} required />
              </label>
              <button className="btn">{t('Send for review', 'আবেদন পাঠান')}</button>
              <p role="status">{msg}</p>
            </form>
          ) : (
            <p>
              {t(
                'The review inbox is unavailable. You can contact the holding archive via the source link on the record.',
                'আবেদন গ্রহণ বন্ধ আছে। মূল উৎসে যোগাযোগ করতে পারেন।',
              )}
            </p>
          )}
        </>
      )}
      {page !== 'contact' && <Link href="/contact">{t('Contact & copyright', 'যোগাযোগ ও কপিরাইট')} ↗</Link>}
    </section>
  )
}
