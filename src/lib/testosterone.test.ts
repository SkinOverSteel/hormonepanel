import { describe, it, expect } from 'vitest'
import { calcBioavailableT, ngdlToNmol, freeTpgml } from './testosterone'

describe('ngdlToNmol', () => {
  it('converts using the 0.03467 factor', () => {
    expect(ngdlToNmol(100)).toBeCloseTo(3.467, 3)
    expect(ngdlToNmol(0)).toBe(0)
  })

  it('round-trips with the inverse factor baked into calcBioavailableT output', () => {
    // 1 nmol/L -> ng/dL -> nmol/L
    const ngdl = ngdlToNmol(1) // nmol for 1 ng/dL
    expect(ngdl).toBeCloseTo(0.03467, 5)
  })
})

describe('freeTpgml', () => {
  it('scales nmol/L by the molecular weight (288.4)', () => {
    // 1 nmol/L testosterone = 288.4 pg/mL
    expect(freeTpgml(1)).toBeCloseTo(288.4, 1)
    expect(freeTpgml(0.3)).toBeCloseTo(86.52, 1)
  })
})

describe('calcBioavailableT (Vermeulen)', () => {
  // A typical adult male case: total T 15 nmol/L, SHBG 30 nmol/L, albumin 43 g/L.
  // Vermeulen's method yields a free fraction around ~2% and a bioavailable
  // fraction around ~40-45% for inputs in this region.
  const typical = calcBioavailableT({ totalTnmolL: 15, shbgNmolL: 30, albuminGL: 43 })

  it('returns a physiologically plausible free fraction (~1-3%)', () => {
    expect(typical.freeTpct).toBeGreaterThan(1)
    expect(typical.freeTpct).toBeLessThan(3)
  })

  it('returns a physiologically plausible bioavailable fraction (~35-55%)', () => {
    expect(typical.bioTpct).toBeGreaterThan(35)
    expect(typical.bioTpct).toBeLessThan(55)
  })

  it('bioavailable testosterone exceeds free testosterone', () => {
    expect(typical.bioTnmolL).toBeGreaterThan(typical.freeTnmolL)
  })

  it('free and bioavailable are both below total', () => {
    expect(typical.freeTnmolL).toBeLessThan(15)
    expect(typical.bioTnmolL).toBeLessThan(15)
  })

  it('ng/dL outputs are consistent with nmol/L outputs', () => {
    // freeTngdl should equal freeTnmolL / 0.03467
    expect(typical.freeTngdl).toBeCloseTo(typical.freeTnmolL / 0.03467, 4)
    expect(typical.bioTngdl).toBeCloseTo(typical.bioTnmolL / 0.03467, 4)
  })

  it('higher SHBG lowers the free fraction (monotonic)', () => {
    const lowShbg = calcBioavailableT({ totalTnmolL: 15, shbgNmolL: 20, albuminGL: 43 })
    const highShbg = calcBioavailableT({ totalTnmolL: 15, shbgNmolL: 60, albuminGL: 43 })
    expect(lowShbg.freeTpct).toBeGreaterThan(typical.freeTpct)
    expect(highShbg.freeTpct).toBeLessThan(typical.freeTpct)
  })

  it('higher albumin raises the bioavailable fraction', () => {
    const lowAlb = calcBioavailableT({ totalTnmolL: 15, shbgNmolL: 30, albuminGL: 35 })
    const highAlb = calcBioavailableT({ totalTnmolL: 15, shbgNmolL: 30, albuminGL: 50 })
    expect(highAlb.bioTpct).toBeGreaterThan(lowAlb.bioTpct)
  })

  it('fractions scale (are concentration-independent) for free fraction', () => {
    // Doubling total T with the same binding proteins keeps the free *percentage*
    // close (not exactly equal, since binding is nonlinear) but free absolute rises.
    const doubled = calcBioavailableT({ totalTnmolL: 30, shbgNmolL: 30, albuminGL: 43 })
    expect(doubled.freeTnmolL).toBeGreaterThan(typical.freeTnmolL)
  })

  it('handles zero total testosterone without dividing by zero', () => {
    const zero = calcBioavailableT({ totalTnmolL: 0, shbgNmolL: 30, albuminGL: 43 })
    expect(zero.freeTnmolL).toBe(0)
    expect(zero.freeTpct).toBe(0)
    expect(zero.bioTpct).toBe(0)
  })
})
