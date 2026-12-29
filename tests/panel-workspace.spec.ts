import { test, expect } from '@playwright/test'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'

// The default Playwright server serves the separate Next draft. Exercise the
// same prerendered Vite output and clean URLs as the current production host.
const serve = createRequire(import.meta.url)('serve-handler')
const server = createServer((req, res) => serve(req, res, { public: 'dist', directoryListing: false }))
let origin: string
test.beforeAll(async () => {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Missing test address')
  origin = 'http://127.0.0.1:' + address.port
})
test.afterAll(() => { server.close() })
test.use({ viewport: { width: 375, height: 812 } })

test('four panel comparison fits a phone and respects residence vs travel', async ({ page }) => {
  await page.goto(origin + '/compare?panel=quest-total-t&panel=marek-base&panel=labcorp-comprehensive-t&panel=everlywell-testosterone')
  const table = page.getByRole('table', { name: 'Side-by-side comparison' })
  await expect(table.getByRole('button')).toHaveCount(4)
  await expect(table).toContainText('Measured · equilibrium dialysis')
  await expect(table).toContainText('Calculated')
  await expect(page.locator('#listing-labcorp-total-t input')).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByLabel('State or territory').selectOption('HI')
  await expect(page.locator('#listing-quest-total-t')).toHaveCount(0)
  await expect(page.locator('#listing-labcorp-total-t')).toHaveCount(0)
  await page.getByLabel('Include tests that require travel').check()
  await expect(page.locator('#listing-labcorp-total-t')).toHaveCount(1)
  await expect(page.locator('#listing-quest-total-t')).toHaveCount(0)
  await expect(table).toContainText('Excluded in HI')
  await table.getByRole('button').first().click()
  await expect(table.getByRole('button')).toHaveCount(3)
  await expect(page.locator('#listing-labcorp-total-t input')).toBeEnabled()
  await page.locator('#listing-labcorp-total-t summary').first().click()
  await expect(page.locator('#listing-labcorp-total-t').getByText('2026-11-23')).toBeVisible()
})

test('atlas search opens a deep link and carries a selection back to comparison', async ({ page }) => {
  await page.goto(origin + '/markers')
  await page.getByRole('searchbox').fill('HOMA')
  await expect(page.getByText('1 of 15 profiles')).toBeVisible()
  await page.locator('a[href="/markers/homa-ir"]').click()
  await expect(page.getByRole('heading', { name: 'Panels with both inputs' })).toBeVisible()
  await page.reload()
  await page.locator('a[href*="panel=marek-base"]').click()
  await expect(page.locator('#listing-marek-base input')).toBeChecked()
})
