// Build-time geocoding + verification. Usage:
//   MAPBOX_TOKEN=pk... npm run geocode
// Writes src/data/verified-coordinates.json. Properties that fail strict validation are
// reported and left out, so they appear as "needs manual confirmation" in the app.
import { readFileSync, writeFileSync } from 'node:fs'

const token = process.env.MAPBOX_TOKEN || process.env.VITE_MAPBOX_TOKEN
if (!token) { console.error('Set MAPBOX_TOKEN (public pk.* token).'); process.exit(1) }

const src = readFileSync(new URL('../src/data/properties.ts', import.meta.url), 'utf8')
const props = [...src.matchAll(/p\('([^']+)', '(\d+)', '([^']+)'/g)].map(([, id, num, street]) => ({
  id, num, address: `${num} ${street}, Los Angeles, CA 90024`,
}))
const [W, S, E, N] = [-118.47, 34.052, -118.425, 34.083]
const out = {}
for (const p of props) {
  const q = new URLSearchParams({ q: p.address, country: 'us', types: 'address', limit: '1', bbox: `${W},${S},${E},${N}`, access_token: token })
  const r = await fetch(`https://api.mapbox.com/search/geocode/v6/forward?${q}`)
  const f = (await r.json()).features?.[0]
  const mc = f?.properties?.match_code
  const [lng, lat] = f?.geometry?.coordinates ?? []
  const ok = f && mc.address_number === 'matched' && mc.street === 'matched' &&
    ['exact', 'high'].includes(mc.confidence) && f.properties.address_number === p.num &&
    lng >= W && lng <= E && lat >= S && lat <= N
  if (ok) { out[p.id] = { lng, lat, source: f.properties.full_address }; console.log('OK  ', p.address, lat, lng) }
  else console.warn('FLAG', p.address, '- no strong match; confirm manually')
}
writeFileSync(new URL('../src/data/verified-coordinates.json', import.meta.url), JSON.stringify(out, null, 2) + '\n')
