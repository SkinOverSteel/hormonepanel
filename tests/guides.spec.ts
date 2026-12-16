import { readGuide } from '../lib/guides'
import { checkPublication } from './publication'
import { test, expect } from '@playwright/test'
import { ARTICLES } from '../src/data/articles'
import { offers, getOffer, displayTotal } from '../data/offers'
import { SOURCES, supplementalSources } from '../data/sources'

const seedOffers: Record<string, string> = {
  'cortisol-dhea-s-timing-caveats': 'marek-comprehensive',
  'labs-in-hand-no-context': 'quest-total-t',
  'pcos-androgen-excess-evaluation': 'labcorp-comprehensive-t',
  'thyroid-and-hormones-together': 'marek-base',
  'when-to-test-progesterone-amh-fsh-lh': 'everlywell-womens-health',
  'is-a-full-panel-worth-it': 'marek-comprehensive',
  'mens-t-vs-broader-panel': 'quest-total-t',
  'womens-cycle-perimenopause-panels': 'quest-menopause',
  'what-comprehensive-really-means': 'marek-comprehensive',
  'trt-and-glp1-lab-follow-ups': 'quest-total-t',
}

test.use({ javaScriptEnabled: false })

for (const article of ARTICLES) {
  const { slug } = article
  test(slug + ' preserves all editorial blocks and renders a static review page', async ({ page }) => {
    const route = '/understand/' + slug
    expect((await page.goto(route))?.status()).toBe(200)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://hormonepanel.com' + route,
    )
    await checkPublication(page, readGuide('content/understand/' + slug + '.mdx'))
    await expect(page.locator('script:not([type="application/ld+json"])')).toHaveCount(1)
    expect(await page.locator('h1 span:last-child').textContent()).toBe(article.title)
    expect(await page.locator('.guide-summary').textContent()).toBe(article.summary)
    expect(await page.locator('.guide-category').textContent()).toBe(article.entryPoint)
    const actual = await page.locator('.guide-copy > *').evaluateAll((blocks) =>
      blocks.map((block) => {
        const tag = block.localName
        const citations = Array.from(block.querySelectorAll('sup a'), (a) =>
          a.getAttribute('href')!.replace('#source-', ''),
        )
        const sources = citations.length ? { sources: citations } : {}
        block.querySelectorAll('sup').forEach((sup) => sup.remove())
        if (tag === 'ul' || tag === 'ol')
          return { type: tag, items: Array.from(block.children, (c) => c.textContent) }
        if (tag === 'h2' || tag === 'h3') return { type: tag, id: block.id, text: block.textContent }
        if (tag === 'aside')
          return {
            type: 'callout',
            tone: block.getAttribute('data-tone'),
            text: block.textContent,
            ...sources,
          }
        if (tag === 'div')
          return {
            type: 'grade',
            grade: block.getAttribute('data-grade'),
            claim: block.querySelector('p')?.textContent,
            ...sources,
          }
        return { type: tag, text: block.textContent, ...sources }
      }),
    )
    expect(actual).toEqual(article.body)
    const ids = [...new Set(article.body.flatMap((b) => b.sources ?? []))]
    for (const id of [...ids, ...(supplementalSources[slug] ?? [])]) {
      const link = page.locator('#source-' + id + ' a')
      expect(await link.textContent()).toBe(SOURCES[id].title)
      const url = new URL((await link.getAttribute('href'))!)
      if (offers.some((o) => o.url === SOURCES[id].url)) {
        expect(url.searchParams.get('utm_source')).toBe('hp')
        expect(url.searchParams.get('utm_content')).toBe(slug)
        url.searchParams.delete('utm_content')
        url.searchParams.delete('utm_source')
      }
      expect(url.href).toBe(SOURCES[id].url)
    }
    await expect(
      page.locator('.reading nav[aria-label="Related links"] a[href^="/understand/"]'),
    ).toHaveCount(3)
    await expect(page.locator('#faq details')).toHaveCount(3)
    const offerId = seedOffers[slug]!
    await expect(page.locator('#decision')).toHaveCount(1)
    expect(await page.locator('#decision dt').allTextContents()).toEqual(['Order', 'Skip', 'Only if'])
    await expect(page.locator('#decision strong')).toHaveText(displayTotal(getOffer(offerId)))
    const button = page.locator('#decision [data-offer]')
    const url = new URL((await button.getAttribute('href'))!)
    expect(url.searchParams.get('utm_source')).toBe('hp')
    expect(url.searchParams.get('utm_content')).toBe(slug)
    for (const [width, height] of [
      [320, 568],
      [360, 640],
      [375, 667],
      [390, 844],
      [412, 780],
      [430, 932],
      [768, 1024],
      [1280, 720],
    ] as const) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => document.fonts.ready)
      await expect(button, slug + ' at ' + width).toBeInViewport({ ratio: 1 })
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(48)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })
}

test('mobile section links and references work without JavaScript', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/understand/mens-t-vs-broader-panel')
  await page.locator('.mobile-index summary').click()
  await page.locator('.mobile-index a[href="#initial-testosterone-workup"]').click()
  await expect(page.locator('#initial-testosterone-workup')).toBeInViewport()
  await page.locator('.guide-copy sup a').first().click()
  await expect(page.locator('#source-testosterone-guideline')).toBeInViewport()
})
