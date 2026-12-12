import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { text, title } from '../../lib/model.js'
import { setting } from '../../lib/instruments.js'
import { translate } from './language'
import type { Item } from '../studio'
import type { Reader } from './Features'
export const bases = {
  plan: {
    name: ['Plan', 'Kaart', 'Street'],
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    credit: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  satellite: {
    name: ['Satellite', 'Satelliet', 'Satellite'],
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    credit: 'Tiles © Esri, Maxar, Earthstar Geographics',
  },
  light: {
    name: ['Clair', 'Licht', 'Light'],
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
    credit: '© OpenStreetMap · © <a href="https://carto.com/attributions">CARTO</a>',
  },
  dark: {
    name: ['Sombre', 'Donker', 'Dark'],
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
    credit: '© OpenStreetMap · © <a href="https://carto.com/attributions">CARTO</a>',
  },
}
type Base = keyof typeof bases
export const validCoordinate = (a: any, b: any) =>
  Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180
export function layer(key: Base) {
  const base = bases[key]
  return L.tileLayer(base.url, { maxZoom: 19, attribution: base.credit })
}
export function marker(point: L.LatLngExpression, label: string, n: number) {
  return L.marker(point, {
    title: label,
    alt: label,
    icon: L.divIcon({
      html: `<span>${n}</span>`,
      className: 'v-marker',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    }),
  })
}
export function Geo({ env }: { env: Reader }) {
  const { site, lang, offline } = env
  const t = translate(lang)
  const ref = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null)
  const [base, setBase] = useState<Base>(setting(site, 'cartography', 'base') || 'plan'),
    [broken, setBroken] = useState(false),
    [filter, setFilter] = useState(''),
    [route, setRoute] = useState(''),
    [selected, setSelected] = useState('')
  const places: Item[] = site.content.places.filter((i: Item) => !filter || i.category === filter)
  const chosen = places.find((p) => p.id === selected)
  const categories = [...new Set<string>(site.content.places.map((i: Item) => i.category).filter(Boolean))]
  useEffect(() => {
    const m = L.map(ref.current!, { scrollWheelZoom: false, attributionControl: !offline }).setView(
      site.territory.center,
      site.territory.zoom,
    )
    map.current = m
    const ob = new ResizeObserver(() => m.invalidateSize())
    ob.observe(ref.current!)
    return () => {
      ob.disconnect()
      m.remove()
      map.current = null
    }
  }, [])
  useEffect(() => {
    if (offline || !map.current) return
    setBroken(false)
    const bg = layer(base)
    bg.on('tileerror', () => setBroken(true))
    bg.addTo(map.current)
    return () => {
      bg.off('tileerror')
      bg.remove()
    }
  }, [base, offline])
  useEffect(() => {
    const m = map.current
    if (!m) return
    const group = L.featureGroup().addTo(m)
    places.forEach((p, n) => {
      if (!validCoordinate(p.lat, p.lng)) return
      marker([p.lat, p.lng], title(p, lang), n + 1)
        .on('click', () => setSelected(p.id))
        .addTo(group)
    })
    const r = site.routes.find((i: Item) => i.id === route)
    if (r)
      L.polyline(r.coords, {
        color: base === 'dark' || base === 'satellite' ? '#f4d295' : '#566f41',
        weight: 5,
      }).addTo(group)
    if (group.getBounds().isValid())
      m.fitBounds(r ? L.latLngBounds(r.coords) : group.getBounds(), {
        padding: [32, 32],
        maxZoom: 15,
        animate: false,
      })
    return () => {
      group.remove()
    }
  }, [filter, site, lang, route, base])
  return (
    <div className="v-geo">
      <div className="v-chips">
        {!offline &&
          Object.entries(bases).map(([k, b]) => (
            <button key={k} onClick={() => setBase(k as Base)} aria-pressed={k === base}>
              {text(b.name, lang)}
            </button>
          ))}
        {categories.length > 1 && (
          <select
            aria-label={t('Filtrer les lieux', 'Locaties filteren', 'Filter places')}
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value)
              setSelected('')
            }}
          >
            <option value="">{t('Tous les lieux', 'Alle plaatsen', 'All places')}</option>
            {categories.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
      </div>
      {(broken || offline) && (
        <p role="status">
          {offline
            ? t(
                'Schéma hors ligne · géométrie seule, sans fond de carte.',
                'Offline schema zonder achtergrond.',
                'Offline diagram without basemap.',
              )
            : t(
                'Fond de carte indisponible en tout ou partie. Les fiches restent accessibles.',
                'Achtergrondkaart niet volledig beschikbaar.',
                'Some map tiles could not be loaded.',
              )}
        </p>
      )}
      {!!site.routes.length && (
        <label className="v-route">
          <select
            aria-label={t('Parcours', 'Routes', 'Routes')}
            value={route}
            onChange={(e) => setRoute(e.target.value)}
          >
            <option value="">{t('Afficher un parcours', 'Toon een route', 'Show a route')}</option>
            {site.routes.map((r: Item) => (
              <option key={r.id} value={r.id}>
                {text(r.name, lang)} · {r.km}
              </option>
            ))}
          </select>
          {route && <small>{site.routes.find((r: Item) => r.id === route)?.note}</small>}
        </label>
      )}
      <div className="v-map-box">
        <div className="v-map" ref={ref} aria-label={t('Carte des lieux', 'Kaart', 'Places map')} />
        {chosen && (
          <button className="v-float" onClick={() => env.open(chosen)}>
            {title(chosen, lang)} ↗
          </button>
        )}
      </div>
      <div className="v-location-list">
        {places.map((p, i) => (
          <button
            key={p.id}
            aria-pressed={p.id === selected}
            onClick={() => {
              setSelected(p.id)
              if (validCoordinate(p.lat, p.lng)) map.current?.setView([p.lat, p.lng], 15, { animate: false })
              env.open(p)
            }}
          >
            <b>{i + 1}</b>
            {title(p, lang)}
          </button>
        ))}
      </div>
    </div>
  )
}
