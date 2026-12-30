import type { Metadata } from 'next'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/noto-sans-bengali'
import '@fontsource-variable/source-serif-4/standard.css'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import './globals.css'
import { Provider } from '@/hooks/site'
import { Footer } from '@/components/header'
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'TimeLens — Explore the Past. Experience the Present.', template: '%s | TimeLens' },
  description:
    'Discover the places and history of Bangladesh through photographs, maps, film and local memories. বাংলাদেশের ইতিহাস ও ছবির সংগ্রহ।',
  openGraph: { images: '/images/sy31.webp' },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top">
        <Provider>
          {children}
          <Footer />
        </Provider>
      </body>
    </html>
  )
}
