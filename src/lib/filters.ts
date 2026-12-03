import type { Property } from '../types'

export interface Filters {
  query: string
  street: string // '' = all
  maxWalk: number | null
  bedrooms: string[]
  amenities: string[]
  availableOnly: boolean
}
export const emptyFilters: Filters = { query: '', street: '', maxWalk: null, bedrooms: [], amenities: [], availableOnly: false }

export const streetOf = (p: Property) => p.street.replace(/^\d+\s+/, '')

export function applyFilters(list: Property[], f: Filters): Property[] {
  const terms = f.query.toLowerCase().split(/\s+/).filter(Boolean)
  return list.filter((p) => {
    const hay = `${p.name} ${p.address}`.toLowerCase()
    if (!terms.every((t) => hay.includes(t))) return false
    if (f.street && streetOf(p) !== f.street) return false
    if (f.maxWalk != null && (p.walkMin == null || p.walkMin > f.maxWalk)) return false
    if (f.bedrooms.length && !f.bedrooms.some((b) => p.bedrooms.includes(b))) return false
    if (f.amenities.length && !f.amenities.every((a) => p.amenities.includes(a))) return false
    if (f.availableOnly && p.available !== true) return false
    return true
  })
}

const uniq = (a: string[]) => [...new Set(a)].sort((x, y) => x.localeCompare(y, undefined, { numeric: true }))

/** Filter options come from the data, so new properties extend them automatically. */
export const facets = (list: Property[]) => ({
  streets: uniq(list.map(streetOf)),
  bedrooms: uniq(list.flatMap((p) => p.bedrooms)),
  amenities: uniq(list.flatMap((p) => p.amenities)),
})

export const isActive = (f: Filters) =>
  !!(f.query || f.street || f.maxWalk != null || f.bedrooms.length || f.amenities.length || f.availableOnly)
