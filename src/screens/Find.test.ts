import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Find } from './Find'

function renderFind() {
  return renderToStaticMarkup(createElement(StaticRouter, {
    location: '/find',
    children: createElement(Find),
  }))
}

describe('find directory', () => {
  it('starts on all concerns and lists every panel', () => {
    const html = renderFind()
    expect(html).toContain('All concerns')
    expect(html).toContain('15 panels')
    expect(html).toContain('PCOS (PMOS) Hormone Test')
    expect(html).toContain('Menopause &amp; Perimenopause Assessment Panel')
    expect(html).toContain('Fasting Glucose Test')
    expect(html).toContain('5 of 5')
    expect(html).toContain('4 of 5')
    expect(html).toContain('3 of 5')
    expect(html).toContain('not met')
  })
})
