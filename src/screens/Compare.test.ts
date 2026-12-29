import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { PANELS } from '../data/panels'
import { Compare } from './Compare'

function renderComparison(query: string) {
  return renderToStaticMarkup(createElement(StaticRouter, {
    location: `/compare?${query}`,
    children: createElement(Compare),
  }))
}

describe('comparison links', () => {
  it('compares four distinct panels with partial overlap and known methods', () => {
    const html = renderComparison('panel=bad&panel=quest-total-t&panel=quest-total-t&panel=labcorp-comprehensive-t&panel=marek-base&panel=everlywell-testosterone&panel=quest-menopause')
    const table = html.match(/<table[\s\S]*?<\/table>/)?.[0] ?? ''
    expect(table.match(/from comparison/g)).toHaveLength(4)
    expect(table).toContain('Calculated')
    expect(table).toContain('Measured · equilibrium dialysis')
    const unique = table.split('Markers listed for this panel only')[1]?.split('</tr>')[0]
    expect(unique).not.toContain('Free Testosterone')
    expect(unique).toContain('Estradiol')
    expect(table).toContain('2 of 4')
    expect(table).toContain('4 of 4')
    expect(table).toContain('Total unknown')
    expect(table).not.toContain('Perimenopause Assessment')
    expect(html).toContain('Price history')
  })

  it('links the featured comparison to the matching side-by-side panels', () => {
    const feature = renderComparison('').match(/<section id="perimenopause-comparison"[\s\S]*?<\/section>/)?.[0]
    expect(feature).toContain('panel=quest-menopause&amp;panel=labcorp-menopause#side-by-side')
    expect(feature).toContain('https://www.questhealth.com/product/menopause-perimenopause-assessment-test-panel/12570M.html')
    expect(feature).toContain('https://www.ondemand.labcorp.com/lab-tests/menopause-test')

    const selected = renderComparison('concern=perimenopause&panel=quest-menopause&panel=labcorp-menopause')
    const table = selected.match(/<table[\s\S]*?<\/table>/)?.[0]
    expect(table).toContain('$161')
    expect(table).toContain('$139</p>')
    expect(feature).toContain('under $175')
    expect(selected).toContain('There is no routine panel to score')
    expect(selected).not.toContain('Cost / relevant marker')
    expect(selected).not.toContain('core markers</span>')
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

  it('labels each unknown total and links it to the worksheet', () => {
    const rows = PANELS.filter((panel) => panel.collection.includes('finger-stick'))
    expect(rows.every((panel) => panel.requiredFeeUsd === null)).toBe(true)
    const html = renderComparison('collection=finger-stick')
    expect(html.split('Total unknown · ').length - 1).toBe(rows.length)
    expect(html.split('href="/tools/results-worksheet"').length - 1).toBe(rows.length)
    expect(renderComparison('collection=lab')).not.toContain('Total unknown · ')
  })

  it('filters by collection=saliva and collection=finger-stick', () => {
    const salivaHtml = renderComparison('collection=saliva')
    expect(salivaHtml).toContain('Men&#x27;s Health Test')
    expect(salivaHtml).not.toContain('Comprehensive Testosterone Test')

    const fingerHtml = renderComparison('collection=finger-stick')
    expect(fingerHtml).toContain('Men&#x27;s Health Test')
    expect(fingerHtml).not.toContain('Comprehensive Testosterone Test')
  })

  it('filters by assay=calculated-free-t and assay=undisclosed', () => {
    const calcHtml = renderComparison('assay=calculated-free-t')
    expect(calcHtml).toContain('Comprehensive Testosterone Test')
    expect(calcHtml).not.toContain('Men&#x27;s Health Test')

    const undisclosedHtml = renderComparison('assay=undisclosed')
    expect(undisclosedHtml).toContain('Methods not disclosed')
    expect(undisclosedHtml).not.toContain('Comprehensive Testosterone Test')
  })

  it('shows cost per relevant marker and missing core markers when a concern is active', () => {
    const html = renderComparison('concern=low-t-men')
    expect(html).toContain('/ relevant marker')
    expect(html).toContain('Missing for')
  })

  it('filters by the shared men’s testosterone mapping', () => {
    const html = renderComparison('concern=low-t-men')
    expect(html).toContain('7 panels')
    expect(html).toContain('Comprehensive Testosterone Test')
    expect(html).toContain('Base Lab Panel (male)')
    expect(html).not.toContain('Women&#x27;s Health Test')
    expect(html).not.toContain('Menopause Test')
    expect(html).not.toContain('Fasting Glucose Test')
  })
})
