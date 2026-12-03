import type { Coord, Property } from '../types'

interface Props {
  properties: Property[]
  total: number
  coords: Record<string, Coord>
  selectedId: string | null
  onSelect: (id: string) => void
  unplaced: Property[]
  hasToken: boolean
}

export default function PropertyList({ properties, total, coords, selectedId, onSelect, unplaced, hasToken }: Props) {
  return (
    <section className="list" aria-label="Properties">
      <h2>{properties.length === total ? `${total} properties near UCLA` : `${properties.length} of ${total} properties`}</h2>
      {properties.length === 0 && <p className="hint">No properties match your search. Try clearing the filters.</p>}
      <ul>
        {properties.map((p) => {
          const placed = !!coords[p.id]
          return (
            <li key={p.id}>
              <button className={p.id === selectedId ? 'sel' : ''} aria-current={p.id === selectedId} onClick={() => onSelect(p.id)}>
                <strong>{p.name}</strong>
                <span>{p.address}</span>
                <span className="meta">
                  {p.walkMin != null && <b>🚶 {p.walkMin} min</b>}
                  {p.driveMin != null && <b>🚗 {p.driveMin} min</b>}
                  {p.available === true && <b className="ok">Available</b>}
                </span>
                {!placed && <em className="flag">Map location needs confirmation</em>}
              </button>
            </li>
          )
        })}
      </ul>
      {unplaced.length > 0 && (
        <p className="notice" role="note">
          {hasToken ? 'No verified address match yet, so not shown on the map (manual confirmation needed): ' : 'Add a Mapbox token to verify and place: '}
          {unplaced.map((p) => p.street).join(', ')}.
        </p>
      )}
    </section>
  )
}
