import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Injects crawlable property info (JSON-LD + <noscript> list) from properties.json into index.html. */
function seo(): Plugin {
  return {
    name: 'zuma-seo',
    transformIndexHtml(html) {
      const props = JSON.parse(readFileSync(new URL('./src/data/properties.json', import.meta.url), 'utf8'))
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Zuma Housing student apartments near UCLA',
        itemListElement: props.map((p: any, i: number) => ({
          '@type': 'ListItem', position: i + 1,
          item: { '@type': 'ApartmentComplex', name: p.name,
            address: { '@type': 'PostalAddress', streetAddress: p.street, addressLocality: 'Los Angeles', addressRegion: 'CA', postalCode: '90024', addressCountry: 'US' },
            ...(p.coordinates ? { geo: { '@type': 'GeoCoordinates', latitude: p.coordinates.lat, longitude: p.coordinates.lng } } : {}) },
        })),
      }
      const list = props.map((p: any) => `<li>${p.address}${p.walkMin != null ? ` – about ${p.walkMin} min walk to UCLA` : ''}</li>`).join('')
      return html
        .replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script></head>`)
        .replace('<div id="root"></div>', `<div id="root"></div><noscript><h1>Zuma Housing properties near UCLA</h1><ul>${list}</ul></noscript>`)
    },
  }
}

export default defineConfig({
  plugins: [react(), seo()],
  build: { rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'mapbox', test: /node_modules[\\/]mapbox-gl/ }] } } } },
})
