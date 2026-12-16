import { test, expect, type Page } from '@playwright/test'
import { selectionPaths, selection } from '../lib/selection'
import { getOffer, offerUrl } from '../data/offers'

for (const path of selectionPaths)
  test(path + ' keeps decisions visible and offers attributable', async ({ page }) => {
    const { pair, verdict } = selection(path)
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/' + path)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('#decision dt')).toHaveCount(3)
    await expect(page.locator('#decision .button')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#decision [data-offer]')).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await expect(page.locator('script[src]')).toHaveCount(path === 'quiz' ? 2 : 1)
    if (pair) {
      await expect(page.locator('.verdict td')).toHaveText(verdict!)
      for (const id of [pair.left, pair.right]) {
        await expect(page.locator('.matchup [data-offer="' + id + '"]')).toHaveAttribute(
          'href',
          offerUrl(getOffer(id), pair.slug),
        )
      }
    }
  })

async function answer(page: Page, answers = ['estradiol', 'prolactin', 'lab', 'known', 'CA']) {
  await page.goto('/quiz')
  await page.locator('.quiz-start').click()
  for (const [i, value] of answers.entries()) {
    await expect(page.locator('#email')).toBeHidden()
    await expect(page.locator('#progress')).toHaveText('Question ' + (i + 1) + ' of 5')
    await page.selectOption('#q' + i, value)
    await page.locator('#match [type=submit]').click()
  }
}
test('five answers, results gate, email-only capture and real panel URL', async ({ page }) => {
  const posts: string[] = []
  page.on('request', (req) => {
    if (req.method() === 'POST' && req.url().endsWith('/api/quiz-email')) posts.push(req.postData()!)
  })
  await answer(page)
  await page.fill('#email', 'bad')
  await page.locator('#match [type=submit]').click()
  expect(posts).toEqual([])
  await page.fill('#email', 'reader@example.com')
  await page.locator('#match [type=submit]').click()
  await expect(page).toHaveURL(/\/panels\/quest-menopause$/)
  expect(posts).toEqual([JSON.stringify({ email: 'reader@example.com' })])
  await expect(page.locator('#decision [data-offer]')).toHaveAttribute('data-offer', 'quest-menopause')
})
test('location exclusion, correcting a response and failed capture', async ({ page }) => {
  await answer(page, ['estradiol', 'prolactin', 'lab', 'known', 'HI'])
  await expect(page.locator('#none')).toBeVisible()
  await expect(page.locator('#email')).toBeHidden()
  await page.click('#back')
  await page.selectOption('#q4', 'CA')
  await page.locator('#match [type=submit]').click()
  await page.route('**/api/quiz-email', (route) => route.fulfill({ status: 503 }))
  await page.fill('#email', 'reader@example.com')
  await page.locator('#match [type=submit]').click()
  await expect(page.locator('#gate [role=alert]')).toContainText('Try again')
  await expect(page.locator('#back')).toBeEnabled()
})
test('email endpoint rejects extra fields and foreign origins', async ({ request, baseURL }) => {
  const url = '/api/quiz-email'
  const data = { email: 'test@example.com' }
  expect((await request.post(url, { data, headers: { Origin: 'https://example.org' } })).status()).toBe(
    403,
  )
  for (const body of [{ ...data, answers: ['test'] }, { email: 'invalid' }]) {
    expect((await request.post(url, { data: body, headers: { Origin: baseURL! } })).status()).toBe(400)
  }
})

test('unavailable kits stay visible for comparison and out of quiz recommendations', async ({
  page,
}) => {
  await page.goto('/panels/everlywell-womens-fertility')
  await expect(page.locator('#decision .availability')).toContainText('Out of stock')
  await expect(page.locator('#decision [data-offer]')).toContainText('Check stock')
  await page.goto('/quiz')
  const options = await page.locator('[data-options]').getAttribute('data-options')
  expect(JSON.parse(options!).map((o: { id: string }) => o.id)).not.toContain(
    'everlywell-womens-fertility',
  )
})
