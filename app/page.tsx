import { HistoryBar } from '@/components/history-bar'
import { Suspense } from 'react'
import { Hero } from '@/features/hero'
import { Explorer } from '@/features/explorer'
import { Discover, Highlights } from '@/features/archive'
import { Compare, Maps, Satellite } from '@/features/viewers'
import { Timeline } from '@/features/timeline'
export default function Home() {
  return (
    <>
      <Suspense>
        <HistoryBar />
      </Suspense>
      <main>
        <Hero />
        <Explorer home />
        <Discover />
        <Compare home />
        <Timeline home />
        <Maps home />
        <Satellite home />
        <Highlights />
      </main>
    </>
  )
}
