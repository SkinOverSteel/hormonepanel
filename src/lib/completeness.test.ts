import { describe, it, expect } from 'vitest'
import { analyzeCompleteness } from './completeness'

const concern = {
  coreMarkers: ['total-t', 'shbg', 'lh'],
  supportingMarkers: ['free-t', 'estradiol'],
}

describe('analyzeCompleteness', () => {
  it('reports full coverage when all core markers are selected', () => {
    const r = analyzeCompleteness(concern, new Set(['total-t', 'shbg', 'lh']))
    expect(r.coverage).toBe(100)
    expect(r.coreHave).toEqual(['total-t', 'shbg', 'lh'])
    expect(r.coreMissing).toEqual([])
  })

  it('reports zero coverage and all core missing for an empty selection', () => {
    const r = analyzeCompleteness(concern, new Set())
    expect(r.coverage).toBe(0)
    expect(r.coreHave).toEqual([])
    expect(r.coreMissing).toEqual(['total-t', 'shbg', 'lh'])
    expect(r.supportHave).toEqual([])
    expect(r.extras).toEqual([])
  })

  it('rounds partial core coverage', () => {
    // 2 of 3 core -> 67%
    const r = analyzeCompleteness(concern, new Set(['total-t', 'shbg']))
    expect(r.coverage).toBe(67)
    expect(r.coreHave).toEqual(['total-t', 'shbg'])
    expect(r.coreMissing).toEqual(['lh'])
  })

  it('separates supporting markers from core and extras', () => {
    const r = analyzeCompleteness(concern, new Set(['total-t', 'free-t', 'estradiol']))
    expect(r.coreHave).toEqual(['total-t'])
    expect(r.supportHave).toEqual(['free-t', 'estradiol'])
    expect(r.extras).toEqual([])
  })

  it('classifies markers outside the concern as extras', () => {
    const r = analyzeCompleteness(concern, new Set(['total-t', 'psa', 'cortisol']))
    expect(r.coreHave).toEqual(['total-t'])
    expect(r.extras.sort()).toEqual(['cortisol', 'psa'])
  })

  it('does not let supporting or extra markers affect coverage', () => {
    const r = analyzeCompleteness(concern, new Set(['free-t', 'estradiol', 'psa']))
    expect(r.coverage).toBe(0)
  })

  it('returns 0 coverage (no divide-by-zero) when the concern has no core markers', () => {
    const r = analyzeCompleteness({ coreMarkers: [], supportingMarkers: ['free-t'] }, new Set(['free-t']))
    expect(r.coverage).toBe(0)
    expect(r.supportHave).toEqual(['free-t'])
  })

  it('preserves core marker order from the concern, not selection order', () => {
    const r = analyzeCompleteness(concern, new Set(['lh', 'total-t']))
    expect(r.coreHave).toEqual(['total-t', 'lh'])
  })
})
