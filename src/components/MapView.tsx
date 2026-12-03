import { useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import { UCLA, type Property } from '../data/properties'
import type { Coord } from '../App'

interface Props {
  properties: Property[]
  coords: Record<string, Coord>
  selectedId: string | null
  onSelect: (id: string | null) => void
  token: string
}

const LINE = 'ucla-line'

export default function MapView({ properties, coords, selectedId, onSelect, token }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const markers = useRef<Record<string, mapboxgl.Marker>>({})
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  // init map + UCLA marker
  useEffect(() => {
    mapboxgl.accessToken = token
    const m = new mapboxgl.Map({
      container: el.current!,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [UCLA.lng, UCLA.lat],
      zoom: 14.6,
      pitch: 30,
      attributionControl: true,
    })
    m.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'bottom-right')
    m.addControl(new mapboxgl.GeolocateControl({ trackUserLocation: false }), 'bottom-right')
    m.on('click', () => onSelectRef.current(null))
    m.on('load', () => {
      m.addSource(LINE, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      m.addLayer({ id: LINE, type: 'line', source: LINE, paint: { 'line-color': '#0f766e', 'line-width': 2.5, 'line-dasharray': [2, 2] } })
    })
    const u = document.createElement('div')
    u.className = 'marker-ucla'
    u.innerHTML = '<span>UCLA</span>'
    new mapboxgl.Marker({ element: u }).setLngLat([UCLA.lng, UCLA.lat]).addTo(m)
    map.current = m
    return () => { m.remove(); map.current = null; markers.current = {} }
  }, [token])

  // property markers (only for verified coordinates)
  useEffect(() => {
    const m = map.current
    if (!m) return
    properties.forEach((p) => {
      const c = coords[p.id]
      if (!c || markers.current[p.id]) return
      const node = document.createElement('button')
      node.className = 'marker-prop'
      node.setAttribute('aria-label', p.name)
      node.innerHTML = `<span>${p.name}</span>`
      node.addEventListener('click', (e) => { e.stopPropagation(); onSelectRef.current(p.id) })
      markers.current[p.id] = new mapboxgl.Marker({ element: node, anchor: 'bottom' }).setLngLat([c.lng, c.lat]).addTo(m)
    })
  }, [properties, coords])

  // selection: highlight, fly, draw line to UCLA
  useEffect(() => {
    const m = map.current
    Object.entries(markers.current).forEach(([id, mk]) =>
      mk.getElement().classList.toggle('active', id === selectedId))
    if (!m) return
    const c = selectedId ? coords[selectedId] : null
    const apply = () => {
      const src = m.getSource(LINE) as mapboxgl.GeoJSONSource | undefined
      src?.setData(c
        ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[c.lng, c.lat], [UCLA.lng, UCLA.lat]] } }
        : { type: 'FeatureCollection', features: [] })
    }
    if (m.isStyleLoaded()) apply(); else m.once('load', apply)
    if (c) {
      const b = new mapboxgl.LngLatBounds([c.lng, c.lat], [c.lng, c.lat]).extend([UCLA.lng, UCLA.lat])
      const mobile = window.innerWidth < 760
      m.fitBounds(b, { padding: mobile ? { top: 80, bottom: 340, left: 40, right: 40 } : { top: 80, bottom: 80, left: 40, right: 440 }, maxZoom: 16.5, duration: 900 })
    }
  }, [selectedId, coords])

  return <div ref={el} className="map" />
}
