import { describe, it, expect } from 'vitest'
import {
  calcHomaIr,
  mmollToMgdlGlucose,
  homaBand,
  tgHdlRatio,
  tgHdlBand,
  MMOLL_TO_MGDL_GLUCOSE,
} from './metabolic'

describe('calcHomaIr', () => {
  it('uses the Matthews (1985) conventional formula: glucose * insulin / 405', () => {
    // 90 mg/dL * 5 µIU/mL / 405 = 1.111...
    expect(calcHomaIr({ fastingGlucoseMgdl: 90, fastingInsulinUiuMl: 5 })).toBeCloseTo(1.1111, 3)
    // 100 * 10 / 405
    expect(calcHomaIr({ fastingGlucoseMgdl: 100, fastingInsulinUiuMl: 10 })).toBeCloseTo(2.4691, 3)
  })

  it('returns 0 for non-positive inputs', () => {
    expect(calcHomaIr({ fastingGlucoseMgdl: 0, fastingInsulinUiuMl: 5 })).toBe(0)
    expect(calcHomaIr({ fastingGlucoseMgdl: 90, fastingInsulinUiuMl: 0 })).toBe(0)
    expect(calcHomaIr({ fastingGlucoseMgdl: -90, fastingInsulinUiuMl: 5 })).toBe(0)
  })
})

describe('mmollToMgdlGlucose', () => {
  it('converts mmol/L glucose to mg/dL with the 18.0182 factor', () => {
    expect(mmollToMgdlGlucose(5)).toBeCloseTo(90.091, 3)
    expect(MMOLL_TO_MGDL_GLUCOSE).toBeCloseTo(18.0182, 4)
  })

  it('agrees with the SI HOMA variant (glucose mmol/L * insulin / 22.5)', () => {
    const glucoseMmol = 5
    const insulin = 6
    const viaConventional = calcHomaIr({
      fastingGlucoseMgdl: mmollToMgdlGlucose(glucoseMmol),
      fastingInsulinUiuMl: insulin,
    })
    const viaSi = (glucoseMmol * insulin) / 22.5
    expect(viaConventional).toBeCloseTo(viaSi, 2)
  })
})

describe('homaBand', () => {
  it('returns a placeholder for non-positive HOMA', () => {
    expect(homaBand(0).label).toBe('—')
    expect(homaBand(-1).label).toBe('—')
  })

  it('assigns the documented bands at their boundaries', () => {
    expect(homaBand(0.5).label).toBe('Insulin-sensitive range')
    expect(homaBand(1.0).label).toBe('Typical range')
    expect(homaBand(1.9).label).toBe('Typical range')
    expect(homaBand(2.0).label).toBe('Borderline range')
    expect(homaBand(2.5).label).toBe('Borderline range')
    expect(homaBand(2.9).label).toBe('Elevated range')
    expect(homaBand(5).label).toBe('Elevated range')
  })

  it('always returns a non-empty note', () => {
    for (const v of [0, 0.5, 1.5, 2.5, 4]) {
      expect(homaBand(v).note.length).toBeGreaterThan(0)
    }
  })
})

describe('tgHdlRatio', () => {
  it('divides triglycerides by HDL', () => {
    expect(tgHdlRatio(150, 50)).toBeCloseTo(3.0, 5)
    expect(tgHdlRatio(100, 50)).toBeCloseTo(2.0, 5)
  })

  it('returns 0 for non-positive inputs', () => {
    expect(tgHdlRatio(0, 50)).toBe(0)
    expect(tgHdlRatio(150, 0)).toBe(0)
    expect(tgHdlRatio(-150, 50)).toBe(0)
  })
})

describe('tgHdlBand', () => {
  it('returns a placeholder for non-positive ratios', () => {
    expect(tgHdlBand(0).label).toBe('—')
  })

  it('assigns the documented bands at their boundaries', () => {
    expect(tgHdlBand(1.5).label).toBe('Favorable range')
    expect(tgHdlBand(2.0).label).toBe('Intermediate range')
    expect(tgHdlBand(2.9).label).toBe('Intermediate range')
    expect(tgHdlBand(3.0).label).toBe('Higher range')
    expect(tgHdlBand(5).label).toBe('Higher range')
  })
})
