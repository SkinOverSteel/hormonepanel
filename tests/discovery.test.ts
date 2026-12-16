import { expect, it } from 'vitest'
import { discovery } from '../scripts/discovery'

it('lists reviewed pages only, with safe XML, even in a mixed export', () => {
  const page = {
    url: 'https://hormonepanel.com/tests/total-t',
    title: 'A test',
    description: 'Example',
    indexable: true,
  }
  const draft = { ...page, url: 'https://hormonepanel.com/private', indexable: false }
  const results = discovery([draft, page])
  for (const result of [results.llms, results.sitemap]) {
    expect(result).toContain(page.url)
    expect(result).not.toContain(draft.url)
  }
  expect(discovery([draft]).sitemap).not.toContain('<loc>')
  expect(results.robots).toContain('https://hormonepanel.com/sitemap.xml')
})
