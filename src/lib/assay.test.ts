import { describe, it, expect } from 'vitest'
import { assessAssay } from './assay'
import type { Panel } from '../data/types'

// Minimal Panel factory — only the fields assessAssay reads matter.
function panel(overrides: Partial<Panel>): Panel {
  return {
    id: 'test',
    providerId: 'quest',
    name: 'Test Panel',
    markers: [],
    collection: 'lab blood draw',
    priceUsd: null,
    requiredFeeUsd: null,
    feeNote: 'Required fees unconfirmed.',
    feeVerified: null,
    turnaround: '3 days',
    physicianReview: false,
    hsaFsaEligible: 'varies',
    cliaLab: true,
    marketedFor: [],
    affiliate: false,
    sourceUrl: 'https://example.com',
    lastVerified: '2026-01-01',
    ...overrides,
  }
}

describe('assessAssay', () => {
  it('reports "undisclosed" when no assay info is present', () => {
    const r = assessAssay(panel({}))
    expect(r.tier).toBe('undisclosed')
    expect(r.strengths).toHaveLength(0)
    expect(r.caveats).toHaveLength(0)
    expect(r.notes).toHaveLength(0)
  })

  it('reports "reference" when only strengths are disclosed', () => {
    const r = assessAssay(
      panel({ assay: { totalT: 'lc-ms', freeT: 'equilibrium-dialysis', estradiol: 'sensitive-lc-ms' } }),
    )
    expect(r.tier).toBe('reference')
    expect(r.strengths.length).toBeGreaterThan(0)
    expect(r.caveats).toHaveLength(0)
  })

  it('reports "standard" when only caveats are disclosed', () => {
    const r = assessAssay(panel({ assay: { totalT: 'immunoassay', estradiol: 'standard-immunoassay' } }))
    expect(r.tier).toBe('standard')
    expect(r.caveats.length).toBeGreaterThan(0)
    expect(r.strengths).toHaveLength(0)
  })

  it('reports "mixed" when both strengths and caveats are present', () => {
    const r = assessAssay(panel({ assay: { totalT: 'lc-ms', estradiol: 'standard-immunoassay' } }))
    expect(r.tier).toBe('mixed')
    expect(r.strengths.length).toBeGreaterThan(0)
    expect(r.caveats.length).toBeGreaterThan(0)
  })

  it('treats calculated free T as a neutral note, tiering as "standard"', () => {
    const r = assessAssay(panel({ assay: { freeT: 'calculated' } }))
    expect(r.notes.length).toBeGreaterThan(0)
    expect(r.strengths).toHaveLength(0)
    expect(r.caveats).toHaveLength(0)
    expect(r.tier).toBe('standard')
  })

  it('flags direct/analog free T as a caveat', () => {
    const r = assessAssay(panel({ assay: { freeT: 'direct-analog' } }))
    expect(r.caveats.some((c) => /direct\/analog/i.test(c))).toBe(true)
    expect(r.tier).toBe('standard')
  })

  it('adds a saliva caveat from the collection method', () => {
    const r = assessAssay(panel({ collection: 'at-home saliva', assay: { totalT: 'lc-ms' } }))
    expect(r.caveats.some((c) => /saliva/i.test(c))).toBe(true)
    // strength + saliva caveat -> mixed
    expect(r.tier).toBe('mixed')
  })

  it('adds a saliva caveat when notes mention saliva', () => {
    const r = assessAssay(panel({ notes: 'Collected via Saliva kit at home' }))
    expect(r.caveats.some((c) => /saliva/i.test(c))).toBe(true)
  })

  it('always exposes a human-readable label matching the tier', () => {
    const r = assessAssay(panel({ assay: { totalT: 'lc-ms' } }))
    expect(r.label).toBe('Reference-grade assays')
  })
})
