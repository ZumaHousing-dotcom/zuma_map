// Smoke test: node tests/e2e.cjs  (needs `npm run dev` on :5173 and Playwright+Chromium installed)
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch()
  const errors = []
  for (const [label, viewport] of [['desktop', { width: 1280, height: 800 }], ['mobile', { width: 390, height: 780 }]]) {
    const page = await b.newPage({ viewport })
    page.on('pageerror', (e) => errors.push(`${label}: ${e.message}`))
    await page.goto('http://localhost:5173/')
    const mobile = viewport.width < 760
    if (mobile) await page.getByRole('button', { name: /^List/ }).click()
    const items = page.locator('.list li button')
    assert.equal(await items.count(), 11, `${label}: 11 properties listed`)

    await page.getByLabel('Search properties by name or address').fill('kelton')
    assert.equal(await items.count(), 3, `${label}: search kelton`)
    await page.getByLabel('Search properties by name or address').fill('')
    await page.getByLabel('Max walk to UCLA').selectOption('5')
    assert.equal(await items.count(), 4, `${label}: walk <= 5`)
    await page.getByRole('button', { name: 'Show all properties' }).click()
    assert.equal(await items.count(), 11)

    // every property opens a card with the right reference times
    const expected = { '832 Hilgard': [2, 1], '1515 Selby': [7, 3], '10600 Wilshire': [12, 4], '1709 Kelton': [6, 2] }
    for (let i = 0; i < 11; i++) {
      if (mobile && !(await items.first().isVisible())) await page.getByRole('button', { name: /^List/ }).click()
      const name = await items.nth(i).locator('strong').innerText()
      await items.nth(i).click()
      const card = page.locator('.card')
      await card.waitFor()
      assert.equal(await card.locator('h2').innerText(), name)
      assert.ok(await card.getByRole('link', { name: /Apply Now|View Property/ }).isVisible(), `${name}: CTA`)
      if (expected[name]) {
        const t = await card.locator('.dist').innerText()
        assert.ok(t.includes(`${expected[name][0]} min`) && t.includes(`${expected[name][1]} min`), `${name}: times ${t}`)
      }
      await card.getByRole('button', { name: /Close/ }).click()
    }
    await page.screenshot({ path: `/tmp/claude-0/shot-${label}.png` })
    console.log(label, 'OK')
    await page.close()
  }
  await b.close()
  assert.deepEqual(errors, [], errors.join('\n'))
})().catch((e) => { console.error(e); process.exit(1) })
