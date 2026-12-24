import { describe, expect, it } from 'vitest'
import { SOURCES } from '../data/sources'
import { sitePage, siteMeta } from '../lib/site'
import { GENETIC_MODULES, GENETIC_TESTING_PAGE } from '../src/data/genetics'
import { GRADE_META } from '../src/data/types'

const { data, body } = sitePage('genetic-testing')
const modules = GENETIC_MODULES.flatMap((block, i) =>
  block.type === 'h2'
    ? [{ ...block, blocks: GENETIC_MODULES.slice(i + 1).slice(0, GENETIC_MODULES.slice(i + 1).findIndex((b) => b.type === 'h2') >>> 0) }]
    : [],
)

describe('genetic testing page', () => {
  it('grades and cites every module from public sources', () => {
    expect(modules).toHaveLength(5)
    for (const { id, blocks } of modules) {
      const grades = blocks.filter((block) => block.type === 'grade')
      expect(grades, id).toHaveLength(1)
      for (const block of blocks) {
        if (block.type === 'p' || block.type === 'grade') expect(block.sources?.length, id).toBeGreaterThan(0)
        for (const source of block.sources ?? [])
          expect(new URL(SOURCES[source].url).hostname).toMatch(/^(medlineplus\.gov|www\.fda\.gov)$/)
      }
    }
  })

  it('keeps the live copy and the clinical review draft identical', () => {
    expect(data.description).toBe(GENETIC_TESTING_PAGE.description)
    expect(body).toContain(GENETIC_TESTING_PAGE.lead)
    expect(body).toContain(GENETIC_TESTING_PAGE.reviewNote)
    expect([...body.matchAll(/<h2 id="([^"]+)">/g)].map((match) => match[1])).toEqual(modules.map(({ id }) => id))
    for (const block of GENETIC_MODULES) {
      if ('items' in block) for (const item of block.items) expect(body).toContain(item)
      else if (block.type === 'grade')
        expect(body).toContain(`**Evidence grade ${block.grade} · ${GRADE_META[block.grade].label}.** ${block.claim}`)
      else expect(body).toContain(block.text)
      for (const source of block.sources ?? []) expect(body).toContain('](' + SOURCES[source].url + ')')
    }
  })

  it('stays an unattributed noindex draft and says review is pending', () => {
    expect(data.stage).toBe('draft')
    expect(data.reviewer).toBeNull()
    expect(siteMeta('genetic-testing').robots).toEqual({ index: false, follow: false })
    expect(GENETIC_TESTING_PAGE.reviewNote).toMatch(/review of this page is pending/)
  })
})
