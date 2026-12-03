import { POI_CATEGORIES, WESTWOOD_BBOX, UCLA } from '../data/config'
import curated from '../data/pois.json'
import type { Poi } from '../types'

const cache = new Map<string, Poi[]>()

/** Curated, manually verified POIs (src/data/pois.json). Unverified entries are ignored. */
export const curatedPois = (cat: string): Poi[] =>
  (curated as Poi[]).filter((p) => p.category === cat && p.verified === true)

/**
 * Fetch POIs for one category from the Mapbox Search Box category endpoint (real POI dataset,
 * limited to the Westwood box). Cached in memory + sessionStorage so each category is requested once.
 */
export async function loadPois(cat: string, token: string): Promise<Poi[]> {
  const def = POI_CATEGORIES.find((c) => c.id === cat)
  const base = curatedPois(cat)
  if (!def?.mapbox) return base
  const key = `zuma-poi-${cat}`
  if (cache.has(cat)) return cache.get(cat)!
  try {
    const hit = sessionStorage.getItem(key)
    if (hit) { const v = JSON.parse(hit) as Poi[]; cache.set(cat, v); return v }
  } catch { /* storage unavailable */ }
  const [w, s, e, n] = WESTWOOD_BBOX
  const url = `https://api.mapbox.com/search/searchbox/v1/category/${def.mapbox}?` + new URLSearchParams({
    access_token: token, limit: '25', language: 'en', bbox: `${w},${s},${e},${n}`, proximity: `${UCLA.lng},${UCLA.lat}`,
  })
  try {
    const res = await fetch(url)
    if (!res.ok) return base
    const json = await res.json()
    const found: Poi[] = (json.features ?? []).flatMap((f: any) => {
      const [lng, lat] = f.geometry?.coordinates ?? []
      if (typeof lng !== 'number' || !f.properties?.name || lng < w || lng > e || lat < s || lat > n) return []
      return [{ id: f.properties.mapbox_id ?? `${cat}-${f.properties.name}`, name: f.properties.name, category: cat, lng, lat,
        address: f.properties.full_address ?? f.properties.address, verified: true, source: 'Mapbox Search Box' }]
    })
    const all = [...base, ...found]
    cache.set(cat, all)
    try { sessionStorage.setItem(key, JSON.stringify(all)) } catch { /* ignore */ }
    return all
  } catch {
    return base
  }
}
