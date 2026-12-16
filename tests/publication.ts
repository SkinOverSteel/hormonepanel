import { expect, type Page } from '@playwright/test'
import type { Reviewer } from '../data/reviewers'

export async function checkPublication(
  page: Page,
  source: { data: { stage: string }; reviewer?: Reviewer; reviewed: string | null },
) {
  const robots = page.locator('meta[name=robots]')
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())['@graph']
  const medical = graph.find((node: Record<string, string>) => node['@type'] === 'MedicalWebPage')
  expect(medical).toBeDefined()
  const byline = page.locator('.byline')
  if (source.data.stage !== 'published') {
    await expect(robots).toHaveAttribute('content', /noindex/)
    await expect(byline).toContainText('Reviewed: —')
    expect(medical).not.toHaveProperty('reviewedBy')
    expect(medical).not.toHaveProperty('lastReviewed')
    return
  }
  const { reviewer, reviewed } = source
  if (!reviewer || !reviewed) throw Error('Missing clinical review')
  await expect(page.locator('meta[name=robots][content*="noindex" i]')).toHaveCount(0)
  await expect(byline).toContainText(reviewer.name)
  await expect(byline.locator('time')).toHaveAttribute('datetime', reviewed)
  expect(medical).toMatchObject({
    reviewedBy: {
      '@type': 'Person',
      name: reviewer.name,
      hasCredential: { name: reviewer.credentials },
    },
    lastReviewed: reviewed,
  })
}
