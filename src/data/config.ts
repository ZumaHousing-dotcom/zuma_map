import type { Property } from '../types'
import raw from './properties.json'

export const properties = raw as Property[]

/** UCLA reference landmark (approximate campus centre). */
export const UCLA = { name: 'UCLA', lng: -118.4452, lat: 34.0689 }

/** Westwood box [west, south, east, north]: geocoder results outside it are rejected. */
export const WESTWOOD_BBOX: [number, number, number, number] = [-118.47, 34.045, -118.425, 34.083]

export const BASE_URL = (import.meta.env.VITE_ZUMA_BASE_URL as string | undefined) ?? 'https://zumahousing.com'

export interface PoiCategory {
  id: string
  label: string
  emoji: string
  /** Mapbox Search Box canonical category id (null = curated pois.json only). */
  mapbox: string | null
}
// Edit freely: add a category here and it appears in the toggles.
export const POI_CATEGORIES: PoiCategory[] = [
  { id: 'grocery', label: 'Grocery', emoji: '🛒', mapbox: 'grocery' },
  { id: 'restaurant', label: 'Restaurants', emoji: '🍽️', mapbox: 'restaurant' },
  { id: 'cafe', label: 'Cafes', emoji: '☕', mapbox: 'coffee' },
  { id: 'pharmacy', label: 'Pharmacy', emoji: '💊', mapbox: 'pharmacy' },
  { id: 'transit', label: 'Transit', emoji: '🚌', mapbox: 'bus_station' },
  { id: 'park', label: 'Parks', emoji: '🌳', mapbox: 'park' },
  { id: 'library', label: 'Libraries', emoji: '📚', mapbox: 'library' },
  { id: 'student', label: 'Student spots', emoji: '🎓', mapbox: null },
]
