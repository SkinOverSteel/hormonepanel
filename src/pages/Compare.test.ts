import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Compare } from './Compare'

function renderComparison(query: string) {
  return renderToStaticMarkup(createElement(StaticRouter, {
    location: `/compare?${query}`,
    children: createElement(Compare),
  }))
}

describe('comparison links', () => {
  it('links the featured comparison to the matching side-by-side panels', () => {
    const feature = renderComparison('').match(/<section id="perimenopause-comparison"[\s\S]*?<\/section>/)?.[0]
    expect(feature).toContain('panel=quest-menopause&amp;panel=labcorp-menopause#side-by-side')
    expect(feature).toContain('https://www.questhealth.com/product/menopause-perimenopause-assessment-test-panel/12570M.html')
    expect(feature).toContain('https://www.ondemand.labcorp.com/lab-tests/menopause-test')

    const selected = renderComparison('concern=perimenopause&panel=quest-menopause&panel=labcorp-menopause')
    const table = selected.match(/<table[\s\S]*?<\/table>/)?.[0]
    expect(table).toContain('$161')
    expect(table).toContain('$139')
  })

  it('shows selected panels even when the listing filters hide them', () => {
    const html = renderComparison('concern=perimenopause&panel=quest-total-t&panel=labcorp-total-t')
    const table = html.match(/<table[\s\S]*?<\/table>/)?.[0]
    expect(table).toBeDefined()
    expect(table).toContain('$75')
    expect(table).toContain('$69')
    expect(table).toContain('Quest Health')
    expect(table).toContain('Labcorp OnDemand')
    expect(html).toContain('Markers listed for both:</strong> Total Testosterone')
  })

  it('ignores duplicate and unknown IDs without filling an extra slot', () => {
    const html = renderComparison('panel=quest-total-t&panel=quest-total-t&panel=unknown')
    expect(html).toContain('Choose one more.')
    expect(html).not.toContain('Side-by-side comparison')
  })
})
