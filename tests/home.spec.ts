import { sitePage } from '../lib/site'
import { checkPublication } from './publication'
import { expect, test } from '@playwright/test'

test('mobile decision rows and complete 48px offer CTA fit the first viewport', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [412, 781],
    [430, 932],
    [768, 1024],
    [1280, 720],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('#decision dt')).toHaveCount(3)
    await expect(page.locator('#decision dt').last()).toBeInViewport({ ratio: 1 })
    const button = page.locator('#decision [data-offer]')
    await expect(button, String(width)).toBeInViewport({ ratio: 1 })
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(48)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test('offer attribution, restrictions, schema and draft safety', async ({ page }) => {
  await page.goto('/')
  await checkPublication(page, sitePage('home'))
  await expect(page.locator('#decision .availability')).toContainText('Out of stock')
  await expect(page.locator('#decision .availability')).toContainText('AZ, HI, PR')
  const links = page.locator('[data-offer]')
  await expect(links).toHaveCount(4)
  for (const a of await links.all()) {
    const url = new URL((await a.getAttribute('href'))!)
    expect(url.searchParams.get('utm_source')).toBe('hp')
    expect(url.searchParams.get('utm_content')).toBe('home')
  }
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())[
    '@graph'
  ]
  expect(graph.map((node: Record<string, string>) => node['@type'])).toEqual([
    'Organization',
    'MedicalWebPage',
    'FAQPage',
    'BreadcrumbList',
  ])
  expect(graph[2].mainEntity).toHaveLength(await page.locator('#faq details').count())
  await expect(page.locator('script:not([type="application/ld+json"])')).toHaveCount(2)
  await expect(page.locator('script[src="/search-cta.js"]')).toHaveAttribute('src', '/search-cta.js')
})

test('local search, keyboard dismissal and results', async ({ page }) => {
  await page.goto('/')
  const input = page.getByRole('searchbox')
  await input.fill('TSH')
  await expect(page.locator('#matches a:visible').first()).toHaveAttribute('href', '/tests/tsh')
  await input.press('Escape')
  await expect(page.locator('#matches')).toBeHidden()
  await input.fill('Quest Testosterone')
  await input.press('Enter')
  await expect(page.locator('#matches a:visible')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/total-t#quest-total-t$/)
})
