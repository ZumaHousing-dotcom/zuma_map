import type { Filters } from '../lib/filters'
import { emptyFilters } from '../lib/filters'

interface Props {
  filters: Filters
  onChange: (f: Filters) => void
  facets: { streets: string[]; bedrooms: string[]; amenities: string[] }
}

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

export default function FilterPanel({ filters: f, onChange, facets }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch })
  return (
    <form className="filters" onSubmit={(e) => e.preventDefault()} aria-label="Filter properties">
      <label>
        Street
        <select value={f.street} onChange={(e) => set({ street: e.target.value })}>
          <option value="">All streets</option>
          {facets.streets.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>
        Max walk to UCLA
        <select value={f.maxWalk ?? ''} onChange={(e) => set({ maxWalk: e.target.value ? Number(e.target.value) : null })}>
          <option value="">Any</option>
          {[3, 5, 8, 10, 15].map((n) => <option key={n} value={n}>{n} min</option>)}
        </select>
      </label>

      <fieldset>
        <legend>Bedrooms</legend>
        {facets.bedrooms.length ? facets.bedrooms.map((b) => (
          <label key={b} className="chk"><input type="checkbox" checked={f.bedrooms.includes(b)} onChange={() => set({ bedrooms: toggle(f.bedrooms, b) })} /> {b}</label>
        )) : <p className="hint">No bedroom data yet.</p>}
      </fieldset>

      <fieldset>
        <legend>Amenities</legend>
        {facets.amenities.length ? facets.amenities.map((a) => (
          <label key={a} className="chk"><input type="checkbox" checked={f.amenities.includes(a)} onChange={() => set({ amenities: toggle(f.amenities, a) })} /> {a}</label>
        )) : <p className="hint">No amenity data yet.</p>}
      </fieldset>

      <label className="chk">
        <input type="checkbox" checked={f.availableOnly} onChange={(e) => set({ availableOnly: e.target.checked })} /> Available properties only
      </label>
      <button type="button" className="link" onClick={() => onChange(emptyFilters)}>Show all properties</button>
    </form>
  )
}
