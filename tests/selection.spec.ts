import { checkPublication } from './publication'
import { test, expect, type Page } from '@playwright/test'
import { selectionPaths, selection } from '../lib/selection'
import { getOffer, offerUrl } from '../data/offers'

for (const path of selectionPaths)
  test(path + ' keeps decisions visible and offers attributable', async ({ page }) => {
    const source = selection(path)
    const { pair, verdict } = source
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/' + path)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('#decision dt')).toHaveCount(3)
    await expect(page.locator('#decision .button')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#decision [data-offer]')).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await expect(page.locator('script[src]')).toHaveCount(path === 'quiz' ? 2 : 1)
    await checkPublication(page, source)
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
  await expect(page.locator('#decision .button')).toHaveAttribute('href', /results-worksheet/)
  await expect(page.locator('#decision [data-offer]')).toContainText('Check stock')
  await expect(page.locator('#decision strong')).toHaveText('unknown')
  await page.goto('/quiz')
  const options = await page.locator('[data-options]').getAttribute('data-options')
  expect(JSON.parse(options!).map((o: { id: string }) => o.id)).not.toContain(
    'everlywell-womens-fertility',
  )
})

test('out-of-state draws require a travel choice and never override a purchase exclusion', async ({
  page,
}) => {
  await answer(page, ['total-t', 'free-t', 'lab', 'known', 'HI'])
  await expect(page.locator('#none')).toBeVisible()
  await page.click('#back')
  const travel = page.locator('#travel')
  await travel.check()
  await page.selectOption('#q4', 'ME')
  await expect(travel).not.toBeChecked()
  await page.selectOption('#q4', 'HI')
  await travel.check()
  await page.click('#match [type=submit]')
  await page.fill('#email', 'reader@example.com')
  await page.click('#match [type=submit]')
  await expect(page).toHaveURL(/panels\/labcorp-comprehensive-t$/)
  await expect(page.locator('#decision .availability')).toContainText('Travel from HI, ME, ND')
  // Only panels that cannot be sold to HI residents name both markers, so travel must not be offered.
  await answer(page, ['total-t', 'psa', 'lab', 'known', 'HI'])
  await expect(page.locator('#none')).toBeVisible()
  await page.click('#back')
  await expect(travel).toBeHidden()
  await page.selectOption('#q4', 'CA')
  await page.click('#match [type=submit]')
  await expect(page.locator('#email')).toBeVisible()
})

test('calculation input matches open a real two-test panel after the gate', async ({ page }) => {
  await answer(page, ['homa-ir', 'any', 'lab', 'known', 'CA'])
  await page.fill('#email', 'reader@example.com')
  await page.click('#match [type=submit]')
  await expect(page).toHaveURL(/panels\/ulta-homa-inputs$/)
  await expect(page.locator('.panel-inventory li')).toHaveCount(2)
  await expect(page.locator('#decision .fees')).toContainText('standard draw')
  await expect(page.locator('#decision .availability')).toContainText('HI, NY, NJ, RI')
})
