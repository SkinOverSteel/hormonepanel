import { describe, it, expect } from 'vitest'
import { ARTICLES } from '../src/data/articles'
import { guideFrontmatter } from '../lib/content'
import { listGuides, guideIndex } from '../lib/guides'

const guides = listGuides()
describe('Understand migration', () => {
  it('keeps every original permalink in its original directory order', () => {
    expect(guides).toHaveLength(10)
    expect(guides.map((g) => g.data.slug)).toEqual(ARTICLES.map((a) => a.slug))
    expect(guides.filter((g) => g.data.stage === 'seed')).toHaveLength(10)
  })

  for (const article of ARTICLES) {
    it('preserves article metadata, anchors and references for ' + article.slug, () => {
      const page = guides.find((g) => g.data.slug === article.slug)!
      expect(page.data).toMatchObject({
        heading: article.title,
        description: article.summary,
        entryPoint: article.entryPoint,
        grade: article.grade,
        readMinutes: article.readMinutes,
        updated: article.updated,
      })
      if (article.relatedMarkers) expect(page.data.markerIds).toEqual(article.relatedMarkers)
      expect(page.headings).toEqual(
        article.body.flatMap((block) =>
          block.type === 'h2' || block.type === 'h3'
            ? [{ level: block.type, id: block.id, text: block.text }]
            : [],
        ),
      )
      expect(page.sources).toEqual([
        ...new Set(article.body.flatMap((b) => b.sources ?? [])),
        ...page.supplemental,
      ])
      expect(page.sources.length).toBeGreaterThan(0)
      const original = article.body.flatMap((b) =>
        'items' in b ? b.items : ['claim' in b ? b.claim : b.text],
      )
      for (const { answer } of page.data.faq) expect(original).toContain(answer)
      expect(page.reviewed).toBeNull()
      expect(guideFrontmatter.safeParse({ ...page.data, stage: 'published' }).success).toBe(false)
    })
  }

  it('checks seed CTAs, decisions and verification and rejects partial draft offers', () => {
    const seed = guides.find((g) => g.data.stage === 'seed')!.data
    for (const change of [
      { cta: undefined },
      { decision: undefined },
      { lastVerified: '2000-01-01' },
      { cta: { label: 'View test', offerId: 'missing' } },
      { stage: 'migration' },
      { links: [] },
    ])
      expect(guideFrontmatter.safeParse({ ...seed, ...change }).success).toBe(false)
  })

  it('rejects missing sources, repeated section anchors and invalid grading', () => {
    expect(() => guideIndex('Text<Cite id="unknown" />')).toThrow()
    expect(() => guideIndex('<h2 id="repeat">One</h2>\n\n<h2 id="repeat">Two</h2>')).toThrow()
    expect(() => guideIndex('<Evidence grade="X">Text</Evidence>')).toThrow()
  })
})
