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
