import { WESTWOOD_BBOX } from '../data/config'
import type { Property } from '../types'

export interface GeoResult {
  lng: number
  lat: number
  placeName: string
}

/**
 * Forward-geocode via the Mapbox Geocoding API (v6) and accept the result ONLY if it is a
 * strong match: same house number, exact/high confidence, inside the Westwood box.
 * Returns null otherwise so the property is flagged for manual confirmation.
 */
export async function geocodeProperty(p: Property, token: string): Promise<GeoResult | null> {
  const [west, south, east, north] = WESTWOOD_BBOX
  const url =
    'https://api.mapbox.com/search/geocode/v6/forward?' +
    new URLSearchParams({
      q: p.address,
      country: 'us',
      types: 'address',
      limit: '1',
      bbox: `${west},${south},${east},${north}`,
      access_token: token,
    })
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const f = (await res.json()).features?.[0]
    if (!f) return null
    const mc = f.properties?.match_code
    const number = p.street.split(' ')[0]
    const [lng, lat] = f.geometry.coordinates as [number, number]
    const ok =
      mc?.address_number === 'matched' &&
      mc?.street === 'matched' &&
      ['exact', 'high'].includes(mc?.confidence) &&
      f.properties?.context?.address?.address_number === number &&
      lng >= west && lng <= east && lat >= south && lat <= north
    return ok ? { lng, lat, placeName: f.properties.full_address ?? p.address } : null
  } catch {
    return null
  }
}
