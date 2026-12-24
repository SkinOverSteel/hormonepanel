import { describe, expect, it } from 'vitest'
import { PANELS } from '../data/panels'
import { PROVIDERS } from '../data/providers'
import {
  compareTransparencyTies,
  formatTransparencyScore,
  TRANSPARENCY_MAX,
  transparencyScore,
} from './transparency'

describe('transparencyScore', () => {
  it('awards one point per met check and never more than five', () => {
    for (const panel of PANELS) {
      const result = transparencyScore(panel)
      expect(result.max).toBe(TRANSPARENCY_MAX)
      expect(result.checks).toHaveLength(5)
      expect(result.score).toBe(result.checks.filter((check) => check.met).length)
      expect(result.score).toBeLessThanOrEqual(5)
      expect(formatTransparencyScore(result.score)).toBe(`${result.score} of 5`)
    }
  })

  it('gives five points when every check is met, including CLIA', () => {
    const full = PANELS.find((panel) => panel.id === 'marek-base')!
    expect(transparencyScore(full).score).toBe(5)
    expect(transparencyScore(full).checks.every((check) => check.met)).toBe(true)
  })

  it('does not award a second point for CLIA', () => {
    const panel = PANELS.find((item) => item.id === 'quest-total-t')!
    const result = transparencyScore(panel)
    expect(result.checks.find((check) => check.id === 'clia')?.met).toBe(true)
    expect(result.score).toBe(4)
  })

  it('keeps unmet checks in the result', () => {
    const panel = PANELS.find((item) => item.id === 'everlywell-testosterone')!
    const result = transparencyScore(panel)
    expect(result.score).toBe(3)
    expect(result.checks.filter((check) => !check.met).map((check) => check.id)).toEqual([
      'price',
      'markers',
    ])
  })
})

describe('transparency ranking', () => {
  it('orders by score, then seller, then panel name', () => {
    const ranked = [...PANELS]
      .map((panel) => ({ panel, ...transparencyScore(panel) }))
      .sort((a, b) => b.score - a.score || compareTransparencyTies(a.panel, b.panel))

    expect(ranked.map(({ panel, score }) => `${score} ${PROVIDERS[panel.providerId].name} ${panel.name}`)).toEqual([
      '5 Labcorp OnDemand Cholesterol and Lipid Panel Test',
      '5 Labcorp OnDemand PCOS (PMOS) Hormone Test',
      '5 Marek Diagnostics Base Lab Panel (male)',
      '5 Marek Diagnostics Total Health Panel — Comprehensive',
      '5 Quest Health Menopause & Perimenopause Assessment Panel',
      "4 Everlywell Women's Fertility Test",
      "4 Everlywell Women's Health Test",
      '4 Labcorp OnDemand Comprehensive Testosterone Test',
      '4 Labcorp OnDemand Fasting Glucose Test',
      '4 Labcorp OnDemand Menopause Test',
      '4 Labcorp OnDemand Total Testosterone Test',
      '4 Labcorp OnDemand Women’s Fertility AMH Test',
      '4 Quest Health Testosterone Test',
      "3 Everlywell Men's Health Test",
      '3 Everlywell Testosterone Test',
    ])
  })
})
