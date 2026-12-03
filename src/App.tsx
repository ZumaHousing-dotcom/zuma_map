import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { POI_CATEGORIES, properties } from './data/config'
import saved from './data/verified-coordinates.json'
import { geocodeProperty } from './lib/geocode'
import { applyFilters, emptyFilters, facets, isActive, type Filters } from './lib/filters'
import { loadPois } from './lib/pois'
import type { Coord, Poi } from './types'
import type { MapApi, StyleMode } from './components/MapView'
import PropertyCard from './components/PropertyCard'
import PropertyList from './components/PropertyList'
import FilterPanel from './components/FilterPanel'

// Mapbox GL is ~1.7MB: load it only when the map renders, so the list/SEO content paints first.
const MapView = lazy(() => import('./components/MapView'))
const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string | undefined

// Coordinate precedence: manual `coordinates` in properties.json > verified-coordinates.json > runtime geocode.
const initialCoords = (): Record<string, Coord> => {
  const out: Record<string, Coord> = { ...(saved as Record<string, Coord>) }
  properties.forEach((p) => { if (p.coordinates) out[p.id] = p.coordinates })
  return out
}

export default function App() {
  const [coords, setCoords] = useState(initialCoords)
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [styleMode, setStyleMode] = useState<StyleMode>('streets')
  const [cats, setCats] = useState<string[]>([])
  const [poiData, setPoiData] = useState<Record<string, Poi[]>>({})
  const [notice, setNotice] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const mapApi = useRef<MapApi>(null)
  const wrap = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!TOKEN) return
    let cancelled = false
    properties.filter((p) => !coords[p.id]).forEach(async (p) => {
      const r = await geocodeProperty(p, TOKEN)
      if (r && !cancelled) setCoords((c) => ({ ...c, [p.id]: { lng: r.lng, lat: r.lat } }))
    })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visible = useMemo(() => applyFilters(properties, filters), [filters])
  const options = useMemo(() => facets(properties), [])
  const unplaced = properties.filter((p) => !coords[p.id])
  const selected = properties.find((p) => p.id === selectedId)
  const pts = (list = visible) => list.flatMap((p) => (coords[p.id] ? [coords[p.id]] : []))

  // keep map + list in sync when filters change
  const firstRun = useRef(true)
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return }
    if (selectedId && !visible.some((p) => p.id === selectedId)) setSelectedId(null)
    if (isActive(filters)) mapApi.current?.fit(pts())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  const toggleCat = (id: string) => {
    const on = !cats.includes(id)
    setCats(on ? [...cats, id] : cats.filter((c) => c !== id))
    if (on && !poiData[id] && TOKEN) loadPois(id, TOKEN).then((d) => setPoiData((s) => ({ ...s, [id]: d })))
  }
  const pois = cats.flatMap((c) => poiData[c] ?? [])
  const noticeT = useRef<number>(undefined)
  const showNotice = useCallback((m: string) => {
    setNotice(m); window.clearTimeout(noticeT.current); noticeT.current = window.setTimeout(() => setNotice(''), 7000)
  }, [])

  useEffect(() => {
    const h = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', h)
    return () => document.removeEventListener('fullscreenchange', h)
  }, [])
  const toggleFullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : wrap.current?.requestFullscreen?.())

  const select = (id: string | null) => { setSelectedId(id); if (id) setPanelOpen(false) }
  const close = useCallback(() => setSelectedId(null), [])

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Zuma Housing"><span className="logo" aria-hidden="true">Z</span><span className="txt">Zuma Housing</span> <em>Westwood</em></a>
        <input
          type="search" className="search" placeholder="Search name or address" aria-label="Search properties by name or address"
          value={filters.query} onChange={(e) => setFilters({ ...filters, query: e.target.value })}
          onFocus={() => window.innerWidth < 760 && setPanelOpen(true)}
        />
        <button className="list-toggle" aria-expanded={panelOpen} onClick={() => setPanelOpen((o) => !o)}>
          {panelOpen ? 'Map' : `List${isActive(filters) ? ` (${visible.length})` : ''}`}
        </button>
      </header>

      <aside className={`sidebar ${panelOpen ? 'open' : ''}`} aria-label="Search results and filters">
        <FilterPanel filters={filters} onChange={setFilters} facets={options} />
        <PropertyList properties={visible} total={properties.length} coords={coords} selectedId={selectedId}
          onSelect={select} unplaced={unplaced} hasToken={!!TOKEN} />
      </aside>

      <main className="map-wrap" ref={wrap}>
        {TOKEN ? (
          <Suspense fallback={<div className="no-token">Loading map…</div>}>
          <MapView ref={mapApi} properties={visible} coords={coords} selectedId={selectedId} onSelect={select}
            token={TOKEN} styleMode={styleMode} pois={pois} onNotice={showNotice} />
          </Suspense>
        ) : (
          <div className="no-token">
            <h2>Mapbox token needed</h2>
            <p>Copy <code>.env.example</code> to <code>.env</code> and set <code>VITE_MAPBOX_TOKEN</code> to a public <code>pk.</code> token. The property list still works without it.</p>
          </div>
        )}

        <div className="chips-row" role="group" aria-label="Nearby places">
          {POI_CATEGORIES.map((c) => (
            <button key={c.id} className={`chip ${cats.includes(c.id) ? 'on' : ''}`} aria-pressed={cats.includes(c.id)} onClick={() => toggleCat(c.id)} disabled={!TOKEN}>
              <span aria-hidden="true">{c.emoji}</span> {c.label}
            </button>
          ))}
        </div>

        {TOKEN && (
          <div className="controls" role="group" aria-label="Map controls">
            <button onClick={() => mapApi.current?.zoom(1)} aria-label="Zoom in">+</button>
            <button onClick={() => mapApi.current?.zoom(-1)} aria-label="Zoom out">−</button>
            <button onClick={() => { setSelectedId(null); mapApi.current?.reset(pts(properties)) }} aria-label="Reset map position">⟲</button>
            <button onClick={() => mapApi.current?.locate()} aria-label="Show my location">◎</button>
            <button onClick={() => setStyleMode(styleMode === 'streets' ? 'satellite' : 'streets')} aria-label={`Switch to ${styleMode === 'streets' ? 'satellite' : 'street'} view`} aria-pressed={styleMode === 'satellite'}>🛰</button>
            <button onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Full screen map'}>{fullscreen ? '⤡' : '⤢'}</button>
          </div>
        )}

        {notice && <div className="toast" role="alert">{notice}</div>}
        {selected && <PropertyCard property={selected} located={!!coords[selected.id]} onClose={close} />}
      </main>
    </div>
  )
}
