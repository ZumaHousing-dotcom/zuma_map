import type { Property } from '../data/properties'

const fmt = (m: number | null) => (m == null ? 'To be confirmed' : `${m} min`)

export default function PropertyCard({ property: p, located, onClose }: { property: Property; located: boolean; onClose: () => void }) {
  return (
    <section className="card" aria-label={p.name}>
      <button className="close" onClick={onClose} aria-label="Close">×</button>
      <div className="photo">
        {p.photos[0] ? <img src={p.photos[0]} alt={p.name} /> : <span>Photo coming soon</span>}
      </div>
      <h3>{p.name}</h3>
      <p className="addr">{p.address}{!located && ' (location unconfirmed)'}</p>

      <div className="dist">
        <div><b>{fmt(p.walkMin)}</b><span>Walk to UCLA</span></div>
        <div><b>{fmt(p.driveMin)}</b><span>Drive to UCLA</span></div>
      </div>
      <p className="src">Distances: Zuma Housing reference data.</p>

      <h4>Details <small className="sample">Sample</small></h4>
      <dl>
        <dt>Bedrooms</dt><dd>{p.beds}</dd>
        <dt>Bathrooms</dt><dd>{p.baths}</dd>
        <dt>Rooms</dt><dd>{p.roomConfigs.join(' · ')}</dd>
        <dt>Pricing</dt><dd>{p.price}</dd>
        <dt>Availability</dt><dd>{p.availability}</dd>
      </dl>
      <ul className="chips">{p.amenities.map((a) => <li key={a}>{a}</li>)}</ul>
      <p className="src">Details above are placeholder content until verified property data is supplied.</p>

      <a className="cta" href={p.applyUrl} target="_blank" rel="noopener noreferrer">Apply Now</a>
    </section>
  )
}
