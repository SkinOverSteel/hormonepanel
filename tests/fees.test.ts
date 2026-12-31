import { describe, expect, it } from 'vitest'
import { catalogListings } from '../data/listings'
import { getOffer, offers } from '../data/offers'
import { getPanel } from '../data/panels'
import { catalogPaths, featuredTotalIncomplete, readCatalog } from '../lib/catalog'
import { assertFeeRecord, WORKSHEET_HREF } from '../lib/fees'
import { displayTotal, effectiveCost } from '../lib/money'
import { recommend } from '../lib/quiz'
import { bundleCandidates } from '../lib/quiz-candidates'
import { selection, selectionPaths } from '../lib/selection'
import { listGuides } from '../lib/guides'
import { CONCERNS } from '../src/data/concerns'
import { analyzePanelForConcern } from '../src/lib/completeness'
import { panelPriceLabel, panelTotalUsd } from '../src/lib/panelPrice'

describe('fee completeness', () => {
  it('requires a verification note and date, or an explicit unknown fee', () => {
    expect(catalogListings.length).toBe(offers.length)
    for (const listing of catalogListings) {
      expect(() => assertFeeRecord(listing)).not.toThrow()
      const offer = getOffer(listing.id)
      expect(offer.mandatoryFees).toBe(listing.requiredFeeUsd)
      expect(offer.feeNote).toBe(listing.feeNote)
      expect(offer.feeVerified).toBe(listing.feeVerified)
      if (listing.requiredFeeUsd === null) {
        expect(listing.feeVerified).toBeNull()
        expect(effectiveCost(offer)).toBeNull()
        expect(displayTotal(offer)).toBe('unknown')
        expect(getPanel(listing.id).effectiveCost()).toBeNull()
      } else {
        expect(listing.feeVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(listing.feeNote.length).toBeGreaterThan(10)
        if (listing.requiredFeeUsd === 0) expect(listing.feeNote).toMatch(/includ/i)
        if (listing.priceUsd !== null)
          expect(effectiveCost(offer)).toBe(
            (Math.round(listing.priceUsd * 100) + Math.round(listing.requiredFeeUsd * 100)) / 100,
          )
      }
    }
    expect(offers.filter((o) => o.mandatoryFees === null).map((o) => o.id)).toEqual([
      'everlywell-mens-health',
      'everlywell-testosterone',
      'everlywell-womens-health',
      'everlywell-womens-fertility',
    ])
  })

  it('rejects a zero fee without verified inclusion and a dated unknown fee', () => {
    const sample = catalogListings.find((row) => row.id === 'labcorp-total-t')!
    expect(() => assertFeeRecord({ ...sample, requiredFeeUsd: 0, feeNote: 'No fee listed.' })).toThrow(
      /inclusion/,
    )
    expect(() =>
      assertFeeRecord({
        ...sample,
        requiredFeeUsd: null,
        feeVerified: '2026-12-24',
      }),
    ).toThrow(/Unknown fees/)
    expect(() => assertFeeRecord({ ...sample, feeVerified: null })).toThrow(/verification date/)
  })

  it('keeps a known list price from becoming a precise total when fees are unknown', () => {
    const offer = getOffer('everlywell-mens-health')
    expect(offer.price).toBe(249)
    expect(offer.mandatoryFees).toBeNull()
    expect(effectiveCost({ price: 249, mandatoryFees: null })).toBeNull()
    expect(displayTotal(offer)).toBe('unknown')
    expect(displayTotal({ price: 38.1, mandatoryFees: null })).toBe('unknown')
    expect(displayTotal({ price: 38.1, mandatoryFees: 0 })).toBe('$38.10')
  })
})

describe('incomplete-fee catalog and quiz behavior', () => {
  it('surfaces the worksheet CTA wherever a featured total is unknown', () => {
    for (const path of catalogPaths) {
      const { data } = readCatalog(path)
      if (featuredTotalIncomplete(data.cta.offerId)) expect(data.next.href).toBe(WORKSHEET_HREF)
    }
    for (const path of selectionPaths) {
      const { data } = selection(path)
      if (featuredTotalIncomplete(data.cta.offerId)) expect(data.next.href).toBe(WORKSHEET_HREF)
    }
    for (const guide of listGuides()) {
      if (featuredTotalIncomplete(guide.data.cta.offerId)) expect(guide.data.next.href).toBe(WORKSHEET_HREF)
    }
  })

  it('rejects catalog pages that keep a precise next step after an unknown total', () => {
    const { data } = readCatalog('panels/everlywell-mens-health')
    expect(data.next.href).toBe(WORKSHEET_HREF)
    expect(() =>
      readCatalog('panels/quest-menopause'),
    ).not.toThrow()
  })

  it('excludes incomplete totals when a confirmed price is required and otherwise ranks by marker fit then verified totals', () => {
    const items = bundleCandidates()
    expect(items.find((item) => item.id === 'everlywell-mens-health')?.priced).toBe(false)
    expect(items.find((item) => item.id === 'everlywell-womens-health')?.priced).toBe(false)
    expect(items.some((item) => item.id === 'everlywell-womens-fertility')).toBe(false)

    expect(recommend(items, ['cortisol', 'any', 'home', 'known', 'CA'])).toBeUndefined()
    expect(recommend(items, ['cortisol', 'any', 'home', 'any', 'CA'])).toBe('everlywell-mens-health')
    expect(recommend(items, ['total-t', 'any', 'home', 'any', 'CA'])).toBe('everlywell-mens-health')
    expect(items.some((item) => item.id === 'quest-menopause')).toBe(false)
    expect(recommend(items, ['estradiol', 'prolactin', 'lab', 'known', 'CA'])).toBe('labcorp-pcos')

    const incomplete = {
      id: 'kit',
      markers: ['a', 'b'],
      priced: false,
      home: true,
      excluded: [],
    }
    const completeWide = {
      id: 'wide',
      markers: ['a', 'b', 'c'],
      priced: true,
      home: true,
      excluded: [],
    }
    const completeSame = { ...completeWide, id: 'same', markers: ['a', 'b'] }
    expect(recommend([incomplete, completeWide], ['a', 'b', 'any', 'any', 'any'])).toBe('kit')
    expect(recommend([incomplete, completeSame], ['a', 'b', 'any', 'any', 'any'])).toBe('same')
    expect(recommend([incomplete, completeSame], ['a', 'b', 'any', 'known', 'any'])).toBe('same')
    expect(recommend([incomplete], ['a', 'b', 'any', 'known', 'any'])).toBeUndefined()
  })
})

describe('incomplete totals across every listing', () => {
  const unknown = catalogListings.filter((row) => row.requiredFeeUsd === null || row.priceUsd === null)

  it('never lets a confirmed-price answer reach a listing with an unknown total', () => {
    const items = bundleCandidates()
    const unpriced = new Set(unknown.map((row) => row.id))
    for (const item of items) expect(item.priced, item.id).toBe(!unpriced.has(item.id))
    const markers = [...new Set(items.flatMap((item) => item.markers))]
    for (const core of markers) {
      for (const extra of ['any', ...markers.filter((id) => id !== core)]) {
        for (const method of ['any', 'lab', 'home']) {
          const match = recommend(items, [core, extra, method, 'known', 'any'], true)
          if (match) expect(unpriced.has(match), [core, extra, method, match].join()).toBe(false)
        }
      }
    }
  })

  it('ranks an unknown total behind an equal match with a known one, whatever the catalog order', () => {
    const known = { id: 'known', markers: ['a', 'b'], priced: true, home: true, excluded: [] }
    const missing = { ...known, id: 'missing', priced: false }
    for (const items of [[known, missing], [missing, known]])
      expect(recommend(items, ['a', 'b', 'any', 'any', 'any'])).toBe('known')
  })

  it('gives the quiz no field that carries seller compensation or a partial price', () => {
    for (const item of bundleCandidates())
      expect(Object.keys(item).sort()).toEqual(['excluded', 'home', 'id', 'markers', 'priced', 'travel'])
  })

  it('omits every derived cost on the live site and says the total is unknown', () => {
    expect(unknown.length).toBeGreaterThan(0)
    for (const row of unknown) {
      expect(panelTotalUsd(row), row.id).toBeNull()
      expect(panelPriceLabel(row), row.id).toMatch(/^Total unknown · \$\d+ list price, required fees unconfirmed$/)
      for (const concern of CONCERNS)
        expect(analyzePanelForConcern(row, concern).costPerRelevantMarker, row.id).toBeNull()
    }
  })
})
