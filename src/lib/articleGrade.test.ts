import { describe, expect, it } from 'vitest'
import { ARTICLES } from '../data/articles'
import { GRADE_META } from '../data/types'
import { lowestSectionGrade, overallGradeExceedsSection } from './articleGrade'

describe('guide evidence grades', () => {
  it('replaces the old Grade A reliance wording', () => {
    expect(GRADE_META.A.blurb).toContain('Well supported for most people. Your situation may differ.')
    expect(GRADE_META.A.blurb).not.toContain('Safe to rely on')
  })

  it('keeps every article overall grade at or below its lowest section grade', () => {
    for (const article of ARTICLES) {
      expect(overallGradeExceedsSection(article), article.slug).toBe(false)
    }
  })

  it('caps the TRT and GLP-1 guide at its GLP-1 section grade', () => {
    const article = ARTICLES.find((item) => item.slug === 'trt-and-glp1-lab-follow-ups')!
    expect(lowestSectionGrade(article)).toBe('B')
    expect(article.grade).toBe('B')
  })
})
