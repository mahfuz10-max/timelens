'use client'
import L from 'leaflet'
import 'leaflet.markercluster'
import { useEffect, useRef, useState } from 'react'
import { useSite } from '@/hooks/site'
import type { Place, Entry } from '@/types'
import { belongs } from '@/data/catalog'
import type { FeatureCollection } from 'geojson'
export type MapProps = {
  selected?: Place
  onPick?: (p: Place) => void
  pin?: (lat: number, lng: number) => void
  overlay?: Entry
  opacity?: number
  streets?: boolean
}
export default function Atlas({
  selected,
  onPick,
  pin,
  overlay,
  opacity = 0.7,
  streets = false,
}: MapProps) {
  const root = useRef<HTMLDivElement>(null),
    layer = useRef<L.ImageOverlay | null>(null)
  const { data, label, t, bn } = useSite()
  const [error, E] = useState(false),
    [tileError, TE] = useState(false)
  const opacityNow = useRef(opacity)
  const callbacks = useRef({ onPick, pin })
  useEffect(() => {
    callbacks.current = { onPick, pin }
  })
  useEffect(() => {
    if (!root.current) return
    E(false)
    TE(false)
    const map = L.map(root.current, {
      zoomSnap: 0.25,
      scrollWheelZoom: false,
      minZoom: 5,
      maxZoom: 18,
      attributionControl: false,
      zoomAnimation: false,
    })
    const credit = L.control.attribution({ prefix: false }).addTo(map)
    credit.addAttribution('<a href="https://data.humdata.org/dataset/cod-ab-bgd">BBS / OCHA</a>')
    const country = L.latLngBounds([
      [20.63, 88.02],
      [26.65, 92.72],
    ])
    map.fitBounds(country, { padding: [8, 8] })
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    })
    tiles.on('tileerror', () => TE(true))
    if (streets || selected?.kind === 'place' || pin) tiles.addTo(map)
    const groups = L.markerClusterGroup({
      maxClusterRadius: 35,
      showCoverageOnHover: false,
      animate: false,
      iconCreateFunction: (c) =>
        L.divIcon({ html: String(c.getChildCount()), className: 'cluster', iconSize: [30, 30] }),
    })
    const byId = new Map(data.places.map((p) => [p.id, p]))
    const home = (s: string) => {
      const el = document.createElement('span')
      el.textContent = s
      return el
    }
    const cover = (p: Place) => data.records.filter((r) => belongs(r, p))
    for (const p of data.places.filter(
      (p) =>
        p.kind === 'place' ||
        p.id === selected?.id ||
        (p.kind === 'district' && cover(p).some((r) => r.type === 'video')),
    )) {
      if (!cover(p).length && p !== selected) continue
      const video = cover(p).some((r) => r.type === 'video')
      const m = L.marker([p.lat, p.lng], {
        title: label(p),
        icon: L.divIcon({
          className: video ? 'pin video' : 'pin',
          iconSize: [19, 19],
          html: video ? '▶' : '',
        }),
      }).bindTooltip(home(label(p)))
      m.on('click', () => callbacks.current.onPick?.(p))
      groups.addLayer(m)
    }
    const base = L.layerGroup()
    const controller = new AbortController()
    const district = selected?.district
    const zoomed = !!district && !streets
    function paint(id: string) {
      const p = byId.get(id),
        rows = p ? cover(p) : [],
        count = rows.filter((r) => r.verified).length
      return {
        fillColor:
          selected?.id === id
            ? '#822838'
            : count > 3
              ? '#aa6b58'
              : count
                ? '#cb997d'
                : rows.length
                  ? '#d9b65c'
                  : '#dad5c2',
        color: '#fffef6',
        weight: 1.2,
        fillOpacity: map.hasLayer(tiles) ? 0.26 : 1,
      }
    }
    async function load() {
      try {
        const geo: FeatureCollection = await (
          await fetch('/geo/' + (zoomed ? district : 'districts') + '.json', { signal: controller.signal })
        ).json()
        if (controller.signal.aborted) return
        const admin = L.geoJSON(geo, {
          style: (f) => paint(f?.properties.id),
          onEachFeature(f, path) {
            const p = byId.get(f.properties.id)
            if (!p) return
            const n = cover(p).filter((r) => r.verified).length
            const polygon = path as L.Path
            polygon.bindTooltip(home(label(p) + ' · ' + n + ' ' + t('verified', 'যাচাইকৃত')), {
              sticky: true,
            })
            polygon.on({
              mouseover: () => polygon.setStyle({ fillColor: '#873448', fillOpacity: 0.87 }),
              mouseout: () => polygon.setStyle(paint(p.id)),
              click: () => callbacks.current.onPick?.(p),
            })
          },
        }).addTo(base)
        if (!streets) base.addTo(map)
        if (zoomed) map.fitBounds(admin.getBounds(), { padding: [24, 24], maxZoom: 11 })
        if (selected && selected.kind !== 'district')
          map.setView([selected.lat, selected.lng], selected.kind === 'place' ? 13 : 10)
        if (overlay?.bounds && overlay.image) {
          const [w, s, e, n] = overlay.bounds
          layer.current = L.imageOverlay(
            overlay.image,
            [
              [s, w],
              [n, e],
            ],
            { opacity: opacityNow.current },
          ).addTo(map)
          map.fitBounds([
            [s, w],
            [n, e],
          ])
        }
        if (!streets && !pin) map.addLayer(groups)
        if (!streets)
          L.control
            .layers(
              {},
              {
                [t('District coverage', 'সংগ্রহের বিস্তৃতি')]: base,
                [t('Street map', 'রাস্তার মানচিত্র')]: tiles,
                [t('Places & film', 'স্থান ও চলচ্চিত্র')]: groups,
              },
            )
            .addTo(map)
        map.on('overlayadd overlayremove', () => admin.setStyle((f) => paint(f?.properties.id)))
      } catch {
        if (!controller.signal.aborted) E(true)
      }
    }
    void load()
    let marker: L.CircleMarker | undefined
    map.on('click', (e) => {
      if (!callbacks.current.pin) return
      const { lat, lng } = e.latlng
      marker?.remove()
      marker = L.circleMarker(e.latlng, { color: '#80273a', radius: 8, fillOpacity: 1 }).addTo(map)
      callbacks.current.pin(+lat.toFixed(5), +lng.toFixed(5))
    })
    const obs = new ResizeObserver(() => map.invalidateSize())
    obs.observe(root.current)
    return () => {
      obs.disconnect()
      controller.abort()
      map.remove()
      layer.current = null
    }
    // Labels are derived from the current language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, selected?.id, bn, streets, overlay])
  useEffect(() => {
    opacityNow.current = opacity
    layer.current?.setOpacity(opacity)
  }, [opacity])
  return (
    <div className="atlas">
      <div
        ref={root}
        className="mapCanvas"
        aria-label={t('Interactive map of Bangladesh', 'বাংলাদেশের মানচিত্র')}
      />
      {tileError && (
        <div className="mapMessage">
          {t('Some street tiles are unavailable.', 'রাস্তার মানচিত্রের কিছু অংশ পাওয়া যায়নি।')}
        </div>
      )}
      {error && (
        <div className="notice">
          {t('Boundaries unavailable. Use the location list.', 'সীমানা পাওয়া যায়নি। তালিকা ব্যবহার করুন।')}
        </div>
      )}
    </div>
  )
}
