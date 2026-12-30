import { HistoryBar } from '@/components/history-bar'
import { Suspense } from 'react'
import Link from 'next/link'
export default function Missing() {
  return (
    <>
      <Suspense>
        <HistoryBar />
      </Suspense>
      <main className="section wrap stack">
        <h1>Page not found</h1>
        <p>পাতাটি পাওয়া যায়নি।</p>
        <Link className="btn" href="/explore">
          Explore Bangladesh
        </Link>
      </main>
    </>
  )
}
