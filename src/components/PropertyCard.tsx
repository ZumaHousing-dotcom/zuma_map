import { useEffect, useRef } from 'react'
import { BASE_URL } from '../data/config'
import type { Property } from '../types'

const mins = (m: number | null) => (m == null ? '—' : `${m} min`)

export default function PropertyCard({ property: p, located, onClose }: { property: Property; located: boolean; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => { ref.current?.focus(); ref.current?.scrollTo(0, 0) }, [p.id])
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const hasDetails = p.bedrooms.length || p.bathrooms || p.roomConfigs.length || p.price || p.available != null || p.availabilityNote
  return (
    <section className="card" ref={ref} tabIndex={-1} aria-label={`${p.name} details`}>
      <div className="grab" aria-hidden="true" />
      <button className="close" onClick={onClose} aria-label="Close property details">×</button>
      {p.photos.length > 0 && (
        <div className="photos">
          {p.photos.map((ph) => <img key={ph.src} src={ph.src} alt={ph.alt} loading="lazy" decoding="async" />)}
        </div>
      )}
      <h2>{p.name}</h2>
      <address>{p.address}</address>
      {!located && <p className="flag">Map location awaiting manual confirmation</p>}

      <div className="dist">
        <div><b>🚶 {mins(p.walkMin)}</b><span>Walk to UCLA</span></div>
        <div><b>🚗 {mins(p.driveMin)}</b><span>Drive to UCLA</span></div>
      </div>
      <p className="src">Approximate reference estimates from Zuma Housing, not live navigation times.</p>

      {hasDetails ? (
        <dl>
          {p.bedrooms.length > 0 && <><dt>Bedrooms</dt><dd>{p.bedrooms.join(', ')}</dd></>}
          {p.bathrooms && <><dt>Bathrooms</dt><dd>{p.bathrooms}</dd></>}
          {p.roomConfigs.length > 0 && <><dt>Rooms</dt><dd>{p.roomConfigs.join(' · ')}</dd></>}
          {p.price && <><dt>Pricing</dt><dd>{p.price}</dd></>}
          {(p.available != null || p.availabilityNote) && (
            <><dt>Availability</dt><dd>{[p.available === true ? 'Available' : p.available === false ? 'Not available' : '', p.availabilityNote].filter(Boolean).join(' – ')}</dd></>
          )}
        </dl>
      ) : (
        <p className="hint">Room, pricing and availability details are coming soon. Contact Zuma Housing for the latest.</p>
      )}
      {p.amenities.length > 0 && <ul className="chips" aria-label="Amenities">{p.amenities.map((a) => <li key={a}>{a}</li>)}</ul>}

      <a className="cta" href={p.url ?? BASE_URL} target="_blank" rel="noopener noreferrer">
        {p.url ? 'View Property' : 'Apply Now'}
      </a>
    </section>
  )
}
