import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { parsePositive } from '../../lib/toolInput'
import { BioavailableT } from './BioavailableT'
import { MetabolicContext } from './MetabolicContext'
import { PanelCompleteness } from './PanelCompleteness'
import { ResultsWorksheet } from './ResultsWorksheet'
import { TimingChecklist } from './TimingChecklist'

const tools: [string, ComponentType][] = [
  ['bioavailable-testosterone', BioavailableT],
  ['metabolic-context', MetabolicContext],
  ['panel-completeness', PanelCompleteness],
  ['results-worksheet', ResultsWorksheet],
  ['timing-prep', TimingChecklist],
]

function render(slug: string, tool: ComponentType) {
  return renderToStaticMarkup(createElement(StaticRouter, {
    location: `/tools/${slug}`,
    children: createElement(tool),
  }))
}

describe('browser-only tools', () => {
  it.each(tools)('%s states that entries stay on the device and has safe buttons', (slug, tool) => {
    const html = render(slug, tool)
    expect(html).toContain('Nothing you enter leaves your device.')
    for (const [button] of html.matchAll(/<button[^>]*>/g)) expect(button).toContain('type="button"')
    for (const [label] of html.matchAll(/<label.*?<\/label>/g)) expect(label).not.toContain('<button')
  })

  it.each(tools.slice(0, 2))('%s names its unit choices and announces results', (slug, tool) => {
    const html = render(slug, tool)
    expect(html).toMatch(/role="group" aria-label="[^"]+ unit"/)
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('role="status"')
  })

  it('names the marker each remove button acts on', () => {
    expect(render('results-worksheet', ResultsWorksheet)).toMatch(/aria-label="Remove [^"]*testosterone[^"]*, row 1"/i)
  })

  it('rejects blank, zero, negative and non-numeric values', () => {
    expect(['', ' ', '0', '-4', '4,5', 'abc', 'Infinity'].map(parsePositive)).toEqual(Array(7).fill(null))
    expect(parsePositive(' 4.3 ')).toBe(4.3)
  })
})
