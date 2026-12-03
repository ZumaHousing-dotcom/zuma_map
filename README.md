# Zuma Housing – Westwood Property Map

Vite + React + TypeScript + Mapbox GL JS. Search/filter list synced with a clustered map, UCLA proximity,
toggleable nearby places, street/satellite, full screen, geolocation, mobile bottom-sheet.

## Setup
```bash
cp .env.example .env      # then set VITE_MAPBOX_TOKEN
npm install
npm run dev               # http://localhost:5173
```
| Command | Purpose |
|---|---|
| `npm run typecheck` / `npm run build` | compile checks / production build in `dist/` |
| `npm test` | unit tests (data + filters) |
| `node tests/e2e.cjs` | browser smoke test (run `npm run dev` first; needs Playwright + Chromium) |
| `MAPBOX_TOKEN=pk… npm run geocode` | geocode + verify every address (see below) |

## Environment variables
| Variable | Required | Notes |
|---|---|---|
| `VITE_MAPBOX_TOKEN` | yes | **Public `pk.` token only.** Vite exposes `VITE_*` to the browser. Never use an `sk.` secret token. In the Mapbox dashboard, restrict the token to your site's URLs (and `localhost` for dev). |
| `VITE_ZUMA_BASE_URL` | no | Fallback target for "Apply Now" when a property has no `url`. Default `https://zumahousing.com`. |

`.env*` files are gitignored. `MAPBOX_TOKEN` (for `npm run geocode`) is read from your shell only.

## Updating content (no code changes)
All property data is in **`src/data/properties.json`**. Add an object to add a property; edit fields to update it.
Unknown values stay `null` / `[]` and are simply hidden in the UI. Filters (street, bedrooms, amenities) build themselves from the data.
- Photos: put files in `public/photos/<id>/`, then `"photos": [{"src": "/photos/<id>/1.jpg", "alt": "Living room"}]`.
- Availability: `"available": true|false|null` plus optional `"availabilityNote"`.
- Walk/drive times are Zuma *reference estimates* and are labelled as such in the UI.
- Extra verified places: `src/data/pois.json` (`verified: true` required). Categories: `src/data/config.ts`.

## Coordinates are never guessed
No property coordinates are hard-coded. A marker appears only when the Mapbox Geocoding API returns a strong match
(same house number, street matched, exact/high confidence, inside Westwood). Precedence:
`coordinates` in properties.json (manual, after you verify) > `verified-coordinates.json` (from `npm run geocode`, commit it) > in-browser geocode.
Anything failing is listed as "Map location needs confirmation" and gets no marker.

Nearby places come from the Mapbox Search Box POI dataset (restricted to Westwood, cached per session) plus `pois.json`.

## Deployment
Static site: `npm run build`, publish `dist/` to any static host (Netlify, Vercel, S3/CloudFront, GitHub Pages).
Set `VITE_MAPBOX_TOKEN` (and optionally `VITE_ZUMA_BASE_URL`) in the host's build environment, and add the production
domain to the token's URL restrictions. To embed in an existing site, link to it or serve it from a sub-path (`vite build --base=/map/`).
Nothing here deploys automatically.
