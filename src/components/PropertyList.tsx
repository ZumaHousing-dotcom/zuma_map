import type { Property } from '../data/properties'
import type { Coord } from '../App'

interface Props {
  properties: Property[]
  coords: Record<string, Coord>
  selectedId: string | null
  onSelect: (id: string) => void
  pending: Property[]
  hasToken: boolean
}

export default function PropertyList({ properties, coords, selectedId, onSelect, pending, hasToken }: Props) {
  return (
    <div className="list">
      <h2>Properties near UCLA</h2>
      <ul>
        {properties.map((p) => {
          const ok = !!coords[p.id]
          return (
            <li key={p.id}>
              <button className={p.id === selectedId ? 'sel' : ''} disabled={!ok} onClick={() => onSelect(p.id)}>
                <strong>{p.name}</strong>
                <span>{p.walkMin != null ? `${p.walkMin} min walk` : 'Distance TBC'}</span>
                {!ok && <em className="flag">Location unconfirmed</em>}
              </button>
            </li>
          )
        })}
      </ul>
      {pending.length > 0 && (
        <p className="notice">
          {hasToken ? 'Not placed on the map (no verified address match; needs manual confirmation): ' : 'Locations not verified yet: '}
          {pending.map((p) => p.address.split(',')[0]).join(', ')}.
        </p>
      )}
    </div>
  )
}
