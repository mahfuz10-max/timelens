'use client'
import { HistoryBar } from '@/components/history-bar'
import { Suspense } from 'react'

export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <>
      <Suspense>
        <HistoryBar />
      </Suspense>
      <main className="section wrap stack">
        <h2>We couldn’t load this view.</h2>
        <p>তথ্য পাওয়া যায়নি।</p>
        <button className="btn" onClick={reset}>
          Try again · আবার দেখুন
        </button>
      </main>
    </>
  )
}
