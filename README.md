# Zuma Housing – Westwood Property Map

Vite + React + TypeScript + Mapbox GL JS.

## Run
```bash
cp .env.example .env   # set VITE_MAPBOX_TOKEN (public pk.* token only)
npm install
npm run dev
```

## Coordinates are never guessed
`src/data/properties.ts` has no hard-coded property coordinates. A marker appears only when the
Mapbox Geocoding API returns a strong match (same house number, exact/high confidence, inside Westwood).

- `MAPBOX_TOKEN=pk... npm run geocode` writes verified results to `src/data/verified-coordinates.json` (commit it).
  Failures are logged as `FLAG`.
- Without that file, the app geocodes in the browser using the same rules.
- Properties that fail are listed as "Location unconfirmed". To place one manually, add
  `"<id>": { "lng": ..., "lat": ... }` to `verified-coordinates.json` after checking it.

## Data status
- Walk/drive times: Zuma reference data. **Missing:** 10777 Ashton driving time; all times for 655, 1707, 1709 Kelton.
- Beds/baths, room types, amenities, pricing, photos, Apply URL: **sample placeholders**, labelled "Sample" in the UI.
  Edit them in `src/data/properties.ts`.
- Brand colours in `src/styles.css` (`:root`) are placeholders.
