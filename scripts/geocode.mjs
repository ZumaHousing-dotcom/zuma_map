// Build-time geocoding + verification. Usage:  MAPBOX_TOKEN=pk... npm run geocode
// Reads src/data/properties.json, writes src/data/verified-coordinates.json.
// A result is accepted only if: same house number, street matched, confidence exact/high,
// inside the Westwood box. Everything else is reported as FLAG (needs manual confirmation).
import { readFileSync, writeFileSync } from 'node:fs'

const token = process.env.MAPBOX_TOKEN || process.env.VITE_MAPBOX_TOKEN
if (!token) { console.error('Set MAPBOX_TOKEN (public pk.* token).'); process.exit(1) }

const props = JSON.parse(readFileSync(new URL('../src/data/properties.json', import.meta.url), 'utf8'))
const [W, S, E, N] = [-118.47, 34.045, -118.425, 34.083]
const out = {}
let flagged = 0
for (const p of props) {
  const q = new URLSearchParams({ q: p.address, country: 'us', types: 'address', limit: '1', bbox: `${W},${S},${E},${N}`, access_token: token })
  const r = await fetch(`https://api.mapbox.com/search/geocode/v6/forward?${q}`)
  if (!r.ok) { console.error('HTTP', r.status, p.address); process.exit(1) }
  const f = (await r.json()).features?.[0]
  const mc = f?.properties?.match_code
  const [lng, lat] = f?.geometry?.coordinates ?? []
  const ok = f && mc?.address_number === 'matched' && mc?.street === 'matched' &&
    ['exact', 'high'].includes(mc.confidence) && f.properties.context?.address?.address_number === p.street.split(' ')[0] &&
    lng >= W && lng <= E && lat >= S && lat <= N
  if (ok) { out[p.id] = { lng, lat, source: f.properties.full_address }; console.log('OK  ', p.address, '->', lat, lng) }
  else { flagged++; console.warn('FLAG', p.address, '- no strong match; confirm manually') }
}
writeFileSync(new URL('../src/data/verified-coordinates.json', import.meta.url), JSON.stringify(out, null, 2) + '\n')
console.log(`${Object.keys(out).length} verified, ${flagged} flagged`)
