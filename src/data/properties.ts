export type Verification = 'unverified' | 'verified'

export interface Property {
  id: string
  name: string
  street: string // used for geocoding
  address: string // display address
  /** Reference proximity data supplied by Zuma Housing. null = not yet provided. */
  walkMin: number | null
  driveMin: number | null
  /** Details below are SAMPLE placeholders until real data is supplied. */
  beds: string
  baths: string
  roomConfigs: string[]
  amenities: string[]
  price: string
  availability: string
  photos: string[]
  applyUrl: string
}

const CITY = 'Los Angeles, CA 90024'
const SAMPLE_AMENITIES = ['Fully furnished', 'In-unit A/C', 'High-speed Wi-Fi', 'Secure entry']
// TODO: replace with the real Zuma application / property URLs.
const APPLY_URL = 'https://zumahousing.com'

const p = (
  id: string,
  num: string,
  streetName: string,
  walkMin: number | null,
  driveMin: number | null,
): Property => ({
  id,
  name: `${num} ${streetName.split(' ')[0]}`,
  street: `${num} ${streetName}`,
  address: `${num} ${streetName}, ${CITY}`,
  walkMin,
  driveMin,
  beds: 'Studio – 3 bd',
  baths: '1 – 2 ba',
  roomConfigs: ['Private room', 'Shared room', 'Entire apartment'],
  amenities: SAMPLE_AMENITIES,
  price: 'Contact for pricing',
  availability: 'Contact for availability',
  photos: [],
  applyUrl: APPLY_URL,
})

export const properties: Property[] = [
  p('832-hilgard', '832', 'Hilgard Ave', 2, 1),
  p('840-hilgard', '840', 'Hilgard Ave', 2, 1),
  p('1515-selby', '1515', 'Selby Ave', 7, 3),
  p('1700-malcolm', '1700', 'Malcolm Ave', 5, 2),
  p('515-landfair', '515', 'Landfair Ave', 4, 2),
  p('10791-ohio', '10791', 'Ohio Ave', 8, 3),
  p('10600-wilshire', '10600', 'Wilshire Blvd', 12, 4),
  // Driving time was cut off in the brief – confirm with Zuma.
  p('10777-ashton', '10777', 'Ashton Ave', 6, null),
  // No proximity data supplied yet for the Kelton properties.
  p('655-kelton', '655', 'Kelton Ave', null, null),
  p('1707-kelton', '1707', 'Kelton Ave', null, null),
  p('1709-kelton', '1709', 'Kelton Ave', null, null),
]

/**
 * UCLA reference point (Bruin Plaza area, approximate campus centre).
 * Landmark only – property coordinates are NEVER hard-coded; see verified-coordinates.json.
 */
export const UCLA = { name: 'UCLA', lng: -118.4452, lat: 34.0689 }

/** Westwood sanity-check box [west, south, east, north] used to reject bad geocoder matches. */
export const WESTWOOD_BBOX: [number, number, number, number] = [-118.47, 34.052, -118.425, 34.083]
