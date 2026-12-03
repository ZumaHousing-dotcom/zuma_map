import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import { POI_CATEGORIES, UCLA } from '../data/config'
import type { Coord, Poi, Property } from '../types'

export type StyleMode = 'streets' | 'satellite'
export interface MapApi {
  zoom: (d: 1 | -1) => void
  reset: (pts: Coord[]) => void
  fit: (pts: Coord[]) => void
  locate: () => void
}
interface Props {
  properties: Property[] // already filtered
  coords: Record<string, Coord>
  selectedId: string | null
  onSelect: (id: string | null) => void
  token: string
  styleMode: StyleMode
  pois: Poi[]
  onNotice: (msg: string) => void
}

const STYLES: Record<StyleMode, string> = {
  streets: 'mapbox://styles/mapbox/light-v11',
  satellite: 'mapbox://styles/mapbox/satellite-streets-v12',
}
const BRAND = '#0f766e'
const INK = '#0f172a'
const FONT = ['DIN Pro Medium', 'Arial Unicode MS Regular']
const empty = { type: 'FeatureCollection', features: [] } as GeoJSON.FeatureCollection

const MapView = forwardRef<MapApi, Props>(function MapView(props, ref) {
  const { properties, coords, selectedId, onSelect, token, styleMode, pois, onNotice } = props
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const poiMarkers = useRef<mapboxgl.Marker[]>([])
  const userMarker = useRef<mapboxgl.Marker | null>(null)
  const appliedStyle = useRef<StyleMode>(styleMode)
  const latest = useRef({ geo: empty, selectedId, coords, onSelect, onNotice })

  const geo: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: properties.flatMap((p) => {
      const c = coords[p.id]
      return c ? [{ type: 'Feature' as const, properties: { id: p.id, name: p.name }, geometry: { type: 'Point' as const, coordinates: [c.lng, c.lat] } }] : []
    }),
  }
  latest.current = { geo, selectedId, coords, onSelect, onNotice }

  const lineData = (id: string | null): GeoJSON.Feature | GeoJSON.FeatureCollection => {
    const c = id ? latest.current.coords[id] : null
    return c
      ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[c.lng, c.lat], [UCLA.lng, UCLA.lat]] } }
      : empty
  }

  const selData = (id: string | null): GeoJSON.FeatureCollection => {
    const c = id ? latest.current.coords[id] : null
    return c ? { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { id }, geometry: { type: 'Point', coordinates: [c.lng, c.lat] } }] } : empty
  }

  // Sources/layers must be re-added after every style change (e.g. street <-> satellite).
  const setup = (m: mapboxgl.Map) => {
    const L = latest.current
    if (!m.getSource('props')) {
      m.addSource('props', { type: 'geojson', data: L.geo, cluster: true, clusterRadius: 48, clusterMaxZoom: 15 })
      m.addSource('selected', { type: 'geojson', data: selData(L.selectedId) })
      m.addSource('ucla-line', { type: 'geojson', data: lineData(L.selectedId) as GeoJSON.GeoJSON })
      m.addLayer({ id: 'ucla-line', type: 'line', source: 'ucla-line', paint: { 'line-color': BRAND, 'line-width': 3, 'line-dasharray': [2, 2] } })
      m.addLayer({ id: 'clusters', type: 'circle', source: 'props', filter: ['has', 'point_count'],
        paint: { 'circle-color': BRAND, 'circle-radius': ['step', ['get', 'point_count'], 18, 4, 22, 8, 26], 'circle-stroke-width': 3, 'circle-stroke-color': '#fff' } })
      m.addLayer({ id: 'cluster-count', type: 'symbol', source: 'props', filter: ['has', 'point_count'],
        layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': FONT, 'text-size': 14, 'text-allow-overlap': true }, paint: { 'text-color': '#fff' } })
      m.addLayer({ id: 'prop-pt', type: 'circle', source: 'props', filter: ['!', ['has', 'point_count']],
        paint: { 'circle-color': BRAND, 'circle-radius': 9, 'circle-stroke-width': 3, 'circle-stroke-color': '#fff' } })
      m.addLayer({ id: 'prop-sel', type: 'circle', source: 'selected',
        paint: { 'circle-color': INK, 'circle-radius': 13, 'circle-stroke-width': 4, 'circle-stroke-color': '#fff' } })
      m.addLayer({ id: 'prop-label', type: 'symbol', source: 'props', filter: ['!', ['has', 'point_count']], minzoom: 14,
        layout: { 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 12, 'text-offset': [0, 1.6], 'text-anchor': 'top', 'text-optional': true },
        paint: { 'text-color': INK, 'text-halo-color': '#fff', 'text-halo-width': 1.6 } })
    }
  }

  useEffect(() => {
    mapboxgl.accessToken = token
    const m = new mapboxgl.Map({
      container: el.current!, style: STYLES[appliedStyle.current], center: [UCLA.lng, UCLA.lat], zoom: 14.6, pitch: 25,
      attributionControl: false, cooperativeGestures: false,
    })
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-left')
    m.on('style.load', () => setup(m))
    m.on('error', (e) => {
      const status = (e.error as { status?: number })?.status
      if (status === 401 || status === 403) latest.current.onNotice('Mapbox rejected the access token. Check VITE_MAPBOX_TOKEN and its URL restrictions.')
    })
    m.on('click', (e) => {
      const layers = ['clusters', 'prop-pt'].filter((l) => m.getLayer(l))
      const f = layers.length ? m.queryRenderedFeatures(e.point, { layers })[0] : undefined
      if (!f) return latest.current.onSelect(null)
      if (f.properties?.cluster_id != null) {
        const src = m.getSource('props') as mapboxgl.GeoJSONSource
        src.getClusterExpansionZoom(f.properties.cluster_id, (err, zoom) => {
          if (!err && zoom != null) m.easeTo({ center: (f.geometry as GeoJSON.Point).coordinates as [number, number], zoom: zoom + 0.5 })
        })
      } else latest.current.onSelect(f.properties!.id as string)
    })
    for (const l of ['clusters', 'prop-pt']) {
      m.on('mouseenter', l, () => (m.getCanvas().style.cursor = 'pointer'))
      m.on('mouseleave', l, () => (m.getCanvas().style.cursor = ''))
    }
    const u = document.createElement('div')
    u.className = 'marker-ucla'
    u.innerHTML = '<span>🎓 UCLA</span>'
    new mapboxgl.Marker({ element: u }).setLngLat([UCLA.lng, UCLA.lat]).addTo(m)
    map.current = m
    if (import.meta.env.DEV) (window as unknown as { __map: mapboxgl.Map }).__map = m
    return () => { m.remove(); map.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  useEffect(() => {
    if (appliedStyle.current === styleMode) return
    appliedStyle.current = styleMode
    map.current?.setStyle(STYLES[styleMode])
  }, [styleMode])

  useEffect(() => { (map.current?.getSource('props') as mapboxgl.GeoJSONSource | undefined)?.setData(geo) })

  useEffect(() => {
    const m = map.current
    if (!m) return
    const apply = () => {
      ;(m.getSource('selected') as mapboxgl.GeoJSONSource | undefined)?.setData(selData(selectedId))
      ;(m.getSource('ucla-line') as mapboxgl.GeoJSONSource | undefined)?.setData(lineData(selectedId) as GeoJSON.GeoJSON)
    }
    apply() // no-op until setup() has added the sources; setup() reads the latest selection itself
    const c = selectedId ? coords[selectedId] : null
    if (c) {
      const mobile = window.innerWidth < 760
      m.fitBounds(new mapboxgl.LngLatBounds([c.lng, c.lat], [c.lng, c.lat]).extend([UCLA.lng, UCLA.lat]), {
        padding: mobile ? { top: 70, bottom: 360, left: 40, right: 40 } : { top: 90, bottom: 60, left: 60, right: 440 },
        maxZoom: 16.5, duration: 900,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, coords])

  // POI markers (only verified POIs are ever passed in)
  useEffect(() => {
    const m = map.current
    if (!m) return
    poiMarkers.current.forEach((x) => x.remove())
    poiMarkers.current = pois.map((p) => {
      const cat = POI_CATEGORIES.find((c) => c.id === p.category)
      const n = document.createElement('div')
      n.className = 'marker-poi'
      n.textContent = cat?.emoji ?? '📍'
      n.title = p.name
      const box = document.createElement('div')
      const t = document.createElement('strong')
      t.textContent = p.name
      box.append(t)
      if (p.address) { const a = document.createElement('div'); a.textContent = p.address; a.className = 'poi-addr'; box.append(a) }
      return new mapboxgl.Marker({ element: n })
        .setLngLat([p.lng, p.lat])
        .setPopup(new mapboxgl.Popup({ offset: 16, closeButton: false }).setDOMContent(box))
        .addTo(m)
    })
  }, [pois])

  useImperativeHandle(ref, () => ({
    zoom: (d) => (d > 0 ? map.current?.zoomIn() : map.current?.zoomOut()),
    reset: (pts) => {
      const m = map.current
      if (!m) return
      const b = new mapboxgl.LngLatBounds([UCLA.lng, UCLA.lat], [UCLA.lng, UCLA.lat])
      pts.forEach((c) => b.extend([c.lng, c.lat]))
      m.fitBounds(b, { padding: 70, pitch: 25, bearing: 0, duration: 900, maxZoom: 15.5 })
    },
    fit: (pts) => {
      const m = map.current
      if (!m || !pts.length) return
      const b = new mapboxgl.LngLatBounds()
      pts.forEach((c) => b.extend([c.lng, c.lat]))
      m.fitBounds(b, { padding: 90, duration: 700, maxZoom: 16 })
    },
    locate: () => {
      if (!navigator.geolocation) return latest.current.onNotice('Location is not supported on this device.')
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const m = map.current
          if (!m) return
          const ll: [number, number] = [pos.coords.longitude, pos.coords.latitude]
          if (!userMarker.current) {
            const d = document.createElement('div')
            d.className = 'marker-user'
            d.setAttribute('aria-label', 'Your location')
            userMarker.current = new mapboxgl.Marker({ element: d })
          }
          userMarker.current.setLngLat(ll).addTo(m)
          m.flyTo({ center: ll, zoom: 15, duration: 1000 })
        },
        () => latest.current.onNotice('Location permission was denied or unavailable.'),
        { enableHighAccuracy: true, timeout: 10000 },
      )
    },
  }))

  return <div ref={el} className="map" role="application" aria-label="Interactive map of Zuma Housing properties near UCLA" />
})
export default MapView
