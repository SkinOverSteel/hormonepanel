import { checkPublication } from './publication'
import { expect, test } from '@playwright/test'
import { catalogPaths, readCatalog, bundles } from '../lib/catalog'
import { getOffer, offers, displayTotal, offerUrl } from '../data/offers'
import { displayRange, ranges } from '../data/ranges'
import { CATALOG_MARKER_IDS, isCatalogMarker } from '../data/catalogMarkers'

for (const path of catalogPaths) {
  test(path + ' has a mobile decision, attributable links and sourced intervals', async ({ page }) => {
    const source = readCatalog(path)
    const { data } = source
    const slug = path.split('/').at(-1)!
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/' + path)
    await page.evaluate(() => document.fonts.ready)
    await checkPublication(page, source)
    await expect(page.locator('script:not([type="application/ld+json"])')).toHaveCount(
      path === 'cost' ? 2 : 1,
    )
    await expect(page.locator('#decision dt')).toHaveCount(3)
    const cta = page.locator('#decision .button:visible')
    for (const [width, height] of [
      [320, 568],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height })
      await expect(cta).toBeInViewport({ ratio: 1 })
      expect((await cta.boundingBox())!.height).toBeGreaterThanOrEqual(48)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
    if (data.cta.offerId) {
      const offer = getOffer(data.cta.offerId)
      if (offer.mandatoryFees === null || offer.price === null) {
        await expect(cta).toHaveAttribute('href', /results-worksheet/)
        await expect(page.locator('#decision [data-offer]')).toHaveAttribute('data-offer', offer.id)
        await expect(page.locator('#decision strong:visible')).toHaveText('unknown')
      } else {
        await expect(cta).toHaveAttribute('data-offer', offer.id)
        await expect(page.locator('#decision strong:visible')).toHaveText(displayTotal(offer))
      }
      await expect(page.locator('#decision .disclosure:visible')).toContainText('commission')
      await expect(page.locator('#decision .availability:visible')).toContainText(
        offer.states?.regions.join(', ') ?? '—',
      )
    } else {
      await expect(page.locator('[data-offer]')).toHaveCount(0)
      await expect(cta).toHaveAttribute('href', new RegExp(data.next.href + '$'))
    }
    for (const link of await page
      .locator('a[data-offer]')
      .evaluateAll((links) =>
        links.map((a) => [a.getAttribute('data-offer'), a.getAttribute('href')]),
      )) {
      expect(link[1]).toBe(offerUrl(getOffer(link[0]!), slug))
    }
    const rows = await page
      .locator('#ranges tbody tr')
      .evaluateAll((rows) =>
        rows.map((r) => [
          r.children[1]?.firstChild?.textContent,
          r.querySelector('td a')?.getAttribute('href') ?? null,
        ]),
      )
    expect(rows).toEqual(
      data.markerIds.flatMap((id) =>
        ranges.filter((m) => m.id === id).map((m) => [displayRange(m), m.source?.url ?? null]),
      ),
    )
    const bundle = bundles.find((b) => b.id === slug)
    if (bundle) {
      const links = await page
        .locator('.panel-inventory li a')
        .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
      expect(links).toEqual(bundle.markerIds.filter(isCatalogMarker).map((id) => '/tests/' + id))
      await expect(page.locator('aside dd').last()).toHaveText(displayTotal(getOffer(slug)))
    }
    if (path === 'tests') await expect(page.locator('.marker-groups a')).toHaveCount(CATALOG_MARKER_IDS.length)
  })
}

test('calculator swaps seller, total, fee disclosure and restrictions together', async ({ page }) => {
  await page.goto('/cost')
  await expect(page.locator('#calculator [data-offer]')).toHaveCount(1)
  for (const offer of offers) {
    await page.selectOption('#listing', offer.id)
    const current = page.locator('[data-quote]:visible')
    await expect(current).toHaveAttribute('data-quote', offer.id)
    await expect(current.locator('.partner')).toHaveText(offer.partner)
    await expect(current.locator('time')).toHaveAttribute('datetime', offer.lastVerified)
    await expect(current.locator('a[data-offer]')).toHaveAttribute('data-offer', offer.id)
    if (offer.outOfStock) await expect(current.locator('a[data-offer]')).toContainText('Check stock')
    await expect(current.locator('strong')).toHaveText(displayTotal(offer))
    await expect(current.locator('a[data-offer]')).toHaveAttribute('href', offerUrl(offer, 'cost'))
    await expect(current.locator('.availability')).toContainText(offer.states?.regions.join(', ') ?? '—')
    if (offer.mandatoryFees === null) await expect(current).not.toContainText('$')
    await expect(page.locator('#unknown-total')).toBeVisible({ visible: displayTotal(offer) === 'unknown' })
  }
})

test('custom quote keeps blank fees unknown and validates cents without requests', async ({ page }) => {
  await page.goto('/cost')
  await page.waitForLoadState('networkidle')
  const requests: string[] = []
  page.on('request', (r) => {
    if (!r.url().endsWith('/api/events')) requests.push(r.url())
  })
  await page.selectOption('#listing', 'custom')
  await page.fill('#base', '38.10')
  const total = page.locator('output')
  await expect(total).toHaveText('unknown')
  await expect(page.locator('#unknown-total a')).toHaveAttribute('href', /results-worksheet/)
  for (const [value, expected] of [
    ['0', '$38.10'],
    ['.20', '$38.30'],
    ['-1', 'unknown'],
    ['1.123', 'unknown'],
    ['bad', 'unknown'],
    ['', 'unknown'],
  ] as const) {
    await page.fill('#fees', value)
    await expect(total).toHaveText(expected)
    await expect(page.locator('#unknown-total')).toBeVisible({ visible: expected === 'unknown' })
  }
  expect(requests).toEqual([])
})
