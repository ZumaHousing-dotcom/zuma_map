import { describe, expect, it } from 'vitest'
import { applyFilters, emptyFilters, facets } from '../src/lib/filters'
import { properties } from '../src/data/config'
import type { Property } from '../src/types'

const mk = (o: Partial<Property>): Property => ({ ...properties[0], ...o })

describe('data', () => {
  it('has the 11 expected properties with unique ids', () => {
    expect(properties).toHaveLength(11)
    expect(new Set(properties.map((p) => p.id)).size).toBe(11)
  })
  it('matches the Zuma reference times', () => {
    const t = Object.fromEntries(properties.map((p) => [p.name, [p.walkMin, p.driveMin]]))
    expect(t['832 Hilgard']).toEqual([2, 1])
    expect(t['10600 Wilshire']).toEqual([12, 4])
    expect(t['1709 Kelton']).toEqual([6, 2])
    expect(t['10777 Ashton']).toEqual([6, 2])
  })
  it('never ships unverified hard-coded coordinates', () => {
    expect(properties.every((p) => p.coordinates === null || (p.coordinates.lat > 34 && p.coordinates.lng < -118))).toBe(true)
  })
})

describe('filters', () => {
  it('searches by name and address', () => {
    expect(applyFilters(properties, { ...emptyFilters, query: 'hilgard' })).toHaveLength(2)
    expect(applyFilters(properties, { ...emptyFilters, query: '1707 kelton' })).toHaveLength(1)
    expect(applyFilters(properties, { ...emptyFilters, query: 'nowhere' })).toHaveLength(0)
  })
  it('filters by street and max walk', () => {
    expect(applyFilters(properties, { ...emptyFilters, street: 'Kelton Ave' })).toHaveLength(3)
    expect(applyFilters(properties, { ...emptyFilters, maxWalk: 5 }).map((p) => p.name).sort())
      .toEqual(['1700 Malcolm', '515 Landfair', '832 Hilgard', '840 Hilgard'])
  })
  it('filters by bedrooms, amenities, availability', () => {
    const list = [mk({ id: 'a', bedrooms: ['2'], amenities: ['Gym'], available: true }), mk({ id: 'b', bedrooms: ['Studio'], amenities: [], available: null })]
    expect(applyFilters(list, { ...emptyFilters, bedrooms: ['2'] }).map((p) => p.id)).toEqual(['a'])
    expect(applyFilters(list, { ...emptyFilters, amenities: ['Gym'] }).map((p) => p.id)).toEqual(['a'])
    expect(applyFilters(list, { ...emptyFilters, availableOnly: true }).map((p) => p.id)).toEqual(['a'])
    expect(facets(list).bedrooms).toEqual(['2', 'Studio'])
  })
})
