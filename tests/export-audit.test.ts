import { expect, it } from 'vitest'
import { brokenLinks, indexingErrors, inspect } from '../scripts/export-audit'
import { origin } from '../lib/paths'

it('checks local fragments and production tool URLs against their actual exports', () => {
  const page = inspect(`<a href="#faq">FAQ</a><section id="faq"></section>
    <a href="${origin}/tools#one">Tool</a><a href="https://example.org/">Source</a>
    <a href="${origin}/tools#two">Missing anchor</a><a href="/lost">Missing page</a>`)
  const legacy = new Map([['/tools', inspect('<h1 id="one">Tool</h1>')]])
  expect(brokenLinks(new Map([['/', page]]), legacy)).toEqual([
    { from: '/', href: origin + '/tools#two' },
    { from: '/', href: '/lost' },
  ])
})

it('requires explicit draft exclusion, one canonical and no unsupported clinical attribution', () => {
  const url = origin + '/'
  const html = `<title>Test</title><meta name="description" content="Example">
    <link href="${url}" rel="canonical"><meta content="nofollow, NOINDEX" name="robots">
    <script type="application/ld+json">{"@graph":[{"@type":"MedicalWebPage",
    "name":"Test","description":"Example","url":"${url}"}]}</script>`
  expect(indexingErrors(inspect(html), url, null)).toEqual([])
  expect(indexingErrors(inspect(html.replace('NOINDEX', 'index')), url, null)).toEqual(['robots'])
  expect(indexingErrors(inspect(html + '<link rel="canonical" href="/">'), url, null)).toContain('canonical')
  expect(indexingErrors(inspect(html.replace('"name"', '"reviewedBy":{},"name"')), url, null))
    .toContain('review attribution')
})
