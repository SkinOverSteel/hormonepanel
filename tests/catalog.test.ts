import { describe, it, expect } from 'vitest'
import { MARKERS } from '../data/glossary'
import { getOffer, offers } from '../data/offers'
import { displayRange, markerSchema, ranges } from '../data/ranges'
import { bundles, catalogPaths, matchingPanels, readCatalog } from '../lib/catalog'
import { catalogFrontmatter } from '../lib/content'
import { displayTotal, effectiveCost } from '../lib/money'
import { WORKSHEET_HREF } from '../lib/fees'

describe('lab directory', () => {
  it('loads all directories, bundles and marker records with matching offers', () => {
    expect(bundles).toHaveLength(11)
    expect(catalogPaths).toHaveLength(36)
    const used = new Set<string>()
    for (const path of catalogPaths) {
      const { data, body } = readCatalog(path)
      expect(catalogFrontmatter.safeParse({ ...data, stage: 'published', reviewer: null }).success).toBe(false)
      const marker = MARKERS.find((m) => path === 'tests/' + m.id)
      if (marker) {
        const items = matchingPanels(marker.id)
        for (const panel of items) used.add(panel.id)
        if (!items.length) expect(data.stage).toBe('unmatched')
        else expect(items.map((p) => p.id)).toContain(data.cta.offerId)
      }
      if (data.cta.offerId && getOffer(data.cta.offerId).mandatoryFees === null) {
        expect(displayTotal(getOffer(data.cta.offerId))).toBe('unknown')
        expect(data.next.href).toBe(WORKSHEET_HREF)
      }
      const words = [
        body,
        ...Object.values(data.decision),
        ...data.faq.flatMap((f) => [f.question, f.answer]),
        marker?.measures,
        marker?.why,
        marker?.caveat,
      ]
        .join(' ')
        .match(/[\p{Letter}\d][^\s]*/gu)
      expect(words?.length, path).toBeGreaterThanOrEqual(250)
    }
    expect(used).toEqual(new Set(offers.map((o) => o.id)))
  })
  it('rejects invented dates or offers on unmatched drafts', () => {
    const { data: matched } = readCatalog('tests/homa-ir')
    const data = {
      ...matched,
      stage: 'unmatched',
      reviewer: null,
      lastVerified: null,
      cta: { ...matched.cta, offerId: null },
    }
    expect(catalogFrontmatter.safeParse(data).success).toBe(true)
    const offer = getOffer('quest-total-t')
    for (const change of [
      { lastVerified: offer.lastVerified },
      { cta: { ...data.cta, offerId: offer.id } },
      { decision: null },
      { stage: 'draft' },
    ]) {
      expect(catalogFrontmatter.safeParse({ ...data, ...change }).success).toBe(false)
    }
  })
  it('requires the cited population and units, including for one-sided limits', () => {
    const sample = ranges.find((m) => m.limit)!
    expect(displayRange(sample)).toMatch(/^[<>]\d+/)
    for (const change of [
      { unit: null },
      { source: { ...sample.source, population: '' } },
      { limit: undefined },
      { refLow: 2, refHigh: 5 },
    ]) {
      expect(markerSchema.safeParse({ ...sample, ...change }).success).toBe(false)
    }
    expect(ranges.filter((m) => !m.source).map((m) => m.id)).toEqual([
      'dhea-saliva',
      'ldl-c',
      'vldl-c',
    ])
  })
  it('adds integer cents and keeps missing components unknown', () => {
    expect(effectiveCost({ price: 0.1, mandatoryFees: 0.2 })).toBe(0.3)
    expect(effectiveCost({ price: null, mandatoryFees: 0 })).toBeNull()
    expect(effectiveCost({ price: 249, mandatoryFees: null })).toBeNull()
  })
})

it('links a dedicated input panel without counting an unreported third result', () => {
  const [pair] = matchingPanels('homa-ir')
  expect(pair?.markerIds).toEqual(['fasting-glucose', 'fasting-insulin'])
  expect(pair?.effectiveCost()).toBe(45.85)
  expect(getOffer(pair!.id).variableDraw).toBe(true)
  expect(ranges.find((m) => m.id === 'homa-ir')?.source?.population).toContain('Rio de Janeiro')
})
