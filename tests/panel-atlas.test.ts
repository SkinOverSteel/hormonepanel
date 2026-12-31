import { describe, expect, it } from 'vitest'
import { atlas, atlasPath } from '../data/atlas'
import { availability, regions } from '../data/availability'
import { PANELS, catalogListings } from '../data/listings'
import { historyFor, observations } from '../data/priceHistory'
import { selectedPanels, sharePath } from '../src/lib/comparison'
import { retained } from '../scripts/routes'
import { containsPrice, listingSignals } from '../scripts/listing-signals.mjs'

describe('panel catalog', () => {
  it('keeps location and concern out of copied links', () => {
    const query = new URLSearchParams('panel=bad&panel=marek-base&panel=labcorp-total-t&concern=low-t-men&region=NY')
    expect(sharePath(selectedPanels(query, PANELS))).toBe('/compare?panel=marek-base&panel=labcorp-total-t#side-by-side')
  })

  it('distinguishes seller exclusions, collection restrictions and stock', () => {
    const status = (id: string, region: string) => availability(PANELS.find(p => p.id === id)!, region)
    expect(new Set(regions).size).toBe(52)
    expect(status('labcorp-total-t', 'HI')).toBe('travel')
    expect(status('quest-total-t', 'HI')).toBe('excluded')
    expect(status('marek-base', 'NY')).toBe('excluded')
    expect(status('everlywell-womens-fertility', 'TX')).toBe('out')
    expect(status('quest-total-t', 'TX')).toBe('out')
    expect(status('quest-menopause', 'TX')).toBe('out')
    expect(status('marek-base', 'TX')).toBe('unconfirmed')
  })

  it('preserves the atlas in both routing modes and resolves every relationship', () => {
    expect(new Set(atlas.map(m => m.id)).size).toBe(15)
    for (const m of atlas) {
      expect(retained).toContain(atlasPath(m.id))
      expect(new URL(m.source).protocol).toBe('https:')
      for (const id of m.related) expect(atlas.some(item => item.id === id)).toBe(true)
    }
    expect(atlasPath('lh')).toBe('/understand#marker-lh')
  })

  it('requires dated evidence for changes to every price and fee', () => {
    const keys = observations.map(o => [o.id, o.date, o.feeDate].join('/'))
    expect(new Set(keys).size).toBe(keys.length)
    for (const row of observations) expect(row.fee === null).toBe(row.feeDate === null)
    for (const p of catalogListings) {
      expect(historyFor(p.id).at(-1)).toEqual({
        id: p.id, date: p.lastVerified, price: p.priceUsd, fee: p.requiredFeeUsd, feeDate: p.feeVerified,
      })
    }
  })

  it('flags method, stock, fee and withdrawal signals without accepting price prefixes', () => {
    expect(containsPrice('$690 or $69.95', 69)).toBe(false)
    expect(containsPrice('$69.00', 69)).toBe(true)
    const panel = PANELS.find(p => p.id === 'marek-base')!
    const notes = listingSignals('This test has been discontinued. Sold out. $7 physician fee.', panel, { mandatoryFees: 0 })
    expect(notes.join(' ')).toMatch(/missing method.*discontinued.*stock.*required fee/)
    expect(listingSignals('<p>LC/MS and equilibrium dialysis</p>', panel, { mandatoryFees: 0 })).toEqual([])
  })
})
