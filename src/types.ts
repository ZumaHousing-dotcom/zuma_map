export interface Photo { src: string; alt: string }

/** One Zuma property. Unknown values stay null / [] – never invent data. */
export interface Property {
  id: string
  name: string
  /** "832 Hilgard Ave" – street line, also used for geocoding and the location filter */
  street: string
  /** Full display address */
  address: string
  /** Zuma reference estimates (minutes). NOT live navigation results. */
  walkMin: number | null
  driveMin: number | null
  /** Bedroom configurations offered, e.g. ["Studio", "2", "3"] */
  bedrooms: string[]
  bathrooms: string | null
  roomConfigs: string[]
  amenities: string[]
  price: string | null
  available: boolean | null
  availabilityNote: string | null
  /** Files under public/photos/<id>/ → { "src": "/photos/<id>/1.jpg", "alt": "..." } */
  photos: Photo[]
  /** Property-specific apply/detail URL; falls back to VITE_ZUMA_BASE_URL */
  url: string | null
  /** Manually confirmed coordinates (overrides geocoding). Leave null until verified. */
  coordinates: { lng: number; lat: number } | null
}

export interface Coord { lng: number; lat: number }

export interface Poi {
  id: string
  name: string
  category: string
  lng: number
  lat: number
  address?: string
  /** true = from a curated file or the Mapbox POI dataset */
  verified: boolean
  source: string
}
