import { useEffect, useMemo, useState } from 'react'
import { properties, type Property } from './data/properties'
import saved from './data/verified-coordinates.json'
import { geocodeProperty } from './lib/geocode'
import MapView from './components/MapView'
import PropertyCard from './components/PropertyCard'
import PropertyList from './components/PropertyList'

export interface Coord { lng: number; lat: number }
const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string | undefined

export default function App() {
  const [coords, setCoords] = useState<Record<string, Coord>>(saved as Record<string, Coord>)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [listOpen, setListOpen] = useState(false)

  // Geocode anything that has no verified coordinates yet (strict match only).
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

  const selected: Property | undefined = useMemo(
    () => properties.find((p) => p.id === selectedId),
    [selectedId],
  )
  const pending = properties.filter((p) => !coords[p.id])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><span className="logo">Z</span> Zuma Housing <em>Westwood</em></div>
        <button className="list-toggle" onClick={() => setListOpen((o) => !o)}>
          {listOpen ? 'Map' : `Properties (${properties.length})`}
        </button>
      </header>

      <aside className={`sidebar ${listOpen ? 'open' : ''}`}>
        <PropertyList
          properties={properties}
          coords={coords}
          selectedId={selectedId}
          onSelect={(id) => { setSelectedId(id); setListOpen(false) }}
          pending={pending}
          hasToken={!!TOKEN}
        />
      </aside>

      <main className="map-wrap">
        {TOKEN ? (
          <MapView properties={properties} coords={coords} selectedId={selectedId} onSelect={setSelectedId} token={TOKEN} />
        ) : (
          <div className="no-token">
            <h2>Mapbox token needed</h2>
            <p>Copy <code>.env.example</code> to <code>.env</code> and set <code>VITE_MAPBOX_TOKEN</code> to a public <code>pk.</code> token.</p>
          </div>
        )}
        {selected && <PropertyCard property={selected} located={!!coords[selected.id]} onClose={() => setSelectedId(null)} />}
      </main>
    </div>
  )
}
