import { checkPublication } from './publication'
import { test, expect, type Page } from '@playwright/test'
import { infoPages, sitePage } from '../lib/site'

function eventsOn(page: Page) {
  const messages: { event: string; start: boolean }[] = []
  page.on('request', (request) => {
    if (request.url().endsWith('/api/events')) {
      expect(request.headers().referer).toBeFalsy()
      const data = request.postDataJSON()
      expect(Object.keys(data).sort()).toEqual(['event', 'start'])
      messages.push(data)
    }
  })
  return messages
}
test('mobile sticky action follows the selected offer after 40% and stays dismissed', async ({
  page,
}) => {
  const events = eventsOn(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cost')
  await expect(page.locator('.sticky-action')).toHaveCount(0)
  await page.selectOption('#listing', 'marek-base')
  const scroll = (fraction: number) =>
    page.evaluate(
      (f) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f),
      fraction,
    )
  const bar = page.locator('.sticky-action')
  await scroll(0.35)
  await expect(bar).toBeHidden()
  await scroll(0.45)
  await expect(bar).toBeVisible()
  const link = bar.locator('a')
  await expect(link).toHaveAttribute('data-offer', 'marek-base')
  await expect(link).toHaveAttribute('href', /utm_source=hp.*utm_content=cost/)
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(48)
  await link.evaluate((a) => a.addEventListener('click', (event) => event.preventDefault()))
  await link.click()
  await bar.getByRole('button').click()
  await scroll(0.85)
  await expect(bar).toBeHidden()
  await expect
    .poll(() => events.map((m) => m.event))
    .toEqual(['page_view', 'decision_impression', 'cta_click', 'outbound_click'])
  expect(events[0]?.start).toBe(true)
  await page.goto('/panels')
  await expect
    .poll(() => events.filter((m) => m.event === 'page_view').map((m) => m.start))
    .toEqual([true, false])
})
test('anonymous quiz events count a successful gate only once', async ({ page }) => {
  const events = eventsOn(page)
  await page.goto('/quiz')
  await page.click('.quiz-start')
  for (const value of ['total-t', 'free-t', 'lab', 'known', 'CA']) {
    await page.selectOption('#match select:visible', value)
    await page.click('#match [type=submit]')
  }
  await page.fill('#email', 'reader@example.com')
  await page.click('#match [type=submit]')
  await expect(page).toHaveURL(/panels\/labcorp-comprehensive-t$/)
  await expect
    .poll(() => events.map((e) => e.event).filter((n) => n.startsWith('quiz') || n === 'email_submit'))
    .toEqual(['quiz_start', 'quiz_complete', 'email_submit'])
})
test('rejects sensitive analytics fields', async ({ request, baseURL }) => {
  for (const data of [
    { event: 'email_submit', start: false, email: 'private@example.com' },
    { event: 'quiz_start', start: true },
    { event: 'unknown', start: false },
  ]) {
    expect((await request.post('/api/events', { headers: { Origin: baseURL! }, data })).status()).toBe(
      400,
    )
  }
})
for (const slug of infoPages)
  test(slug + ' provides a mobile decision and review status', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/' + slug)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('#decision [data-offer]')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://hormonepanel.com/og/' + slug + '.png',
    )
    await checkPublication(page, sitePage(slug))
  })

for (const [path, target] of [['/', '#guides'], ['/cost', '#ulta-homa-inputs']] as const) {
  test(path + ' avoids mobile font requests and preserves offscreen anchors', async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 823 })
    const fonts: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'font') fonts.push(request.url())
    })
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('#decision .button:visible')).toBeInViewport({ ratio: 1 })
    await page.goto(path + target)
    await expect(page.locator(target)).toBeInViewport()
    expect(fonts).toEqual([])
  })
}

test('planning links work without scripts and retain the legacy tool origin', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 740 } })
  const response = await page.goto('/panels/marek-base')
  expect(response?.headers()['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()')
  const related = page.getByRole('navigation', { name: 'Related links' })
  await expect(related.locator('a[href="https://hormonepanel.com/tools/panel-completeness"]')).toBeVisible()
  await related.getByRole('link', { name: 'Compare these panel options' }).click()
  await expect(page).toHaveURL(/\/compare\/marek-base-vs-marek-comprehensive$/)
  await page.close()
})
