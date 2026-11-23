// Renders scripts/og-template.html to public/og-image.png (1200x630) using the
// pre-installed Chromium via Playwright. Run with: npm run og
const { chromium } = require('playwright')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')

;(async () => {
  const root = resolve(__dirname, '..')
  const template = pathToFileURL(resolve(__dirname, 'og-template.html')).href
  const out = resolve(root, 'public/og-image.png')

  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.goto(template, { waitUntil: 'networkidle' })
  // ensure webfonts are fully applied before snapshot
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } })
  await browser.close()
  console.log('gen-og: wrote', out)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
