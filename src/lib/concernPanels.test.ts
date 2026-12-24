import { describe, expect, it } from 'vitest'
import { CONCERN_PANEL_IDS, panelsForConcern } from '../data/concernPanels'
import { CONCERNS } from '../data/concerns'
import { PANELS } from '../data/panels'
import { PROVIDERS } from '../data/providers'

const LOW_T_MEN_NAMES = [
  'Testosterone Test',
  'Total Testosterone Test',
  'Comprehensive Testosterone Test',
  "Men's Health Test",
  'Testosterone Test',
  'Total Health Panel — Comprehensive',
  'Base Lab Panel (male)',
]

describe('concern-to-panel mapping', () => {
  it('covers every concern id', () => {
    expect(Object.keys(CONCERN_PANEL_IDS).sort()).toEqual(CONCERNS.map((c) => c.id).sort())
  })

  it('matches each listing marketedFor list', () => {
    for (const panel of PANELS) {
      const mapped = Object.entries(CONCERN_PANEL_IDS)
        .filter(([, ids]) => (ids as readonly string[]).includes(panel.id))
        .map(([concernId]) => concernId)
        .sort()
      expect(mapped, panel.id).toEqual([...panel.marketedFor].sort())
    }
  })

  it('returns every panel for all concerns', () => {
    expect(panelsForConcern(PANELS, 'all').map((p) => p.id)).toEqual(PANELS.map((p) => p.id))
  })

  it('returns exactly the seven men’s testosterone panels', () => {
    const matches = panelsForConcern(PANELS, 'low-t-men')
    expect(matches).toHaveLength(7)
    expect(matches.map((p) => p.name)).toEqual(LOW_T_MEN_NAMES)
    expect(matches.map((p) => `${PROVIDERS[p.providerId].name} ${p.name}`)).toEqual([
      'Quest Health Testosterone Test',
      'Labcorp OnDemand Total Testosterone Test',
      'Labcorp OnDemand Comprehensive Testosterone Test',
      "Everlywell Men's Health Test",
      'Everlywell Testosterone Test',
      'Marek Diagnostics Total Health Panel — Comprehensive',
      'Marek Diagnostics Base Lab Panel (male)',
    ])
  })

  it('does not place women’s testosterone-containing tests under the men’s concern', () => {
    const ids = panelsForConcern(PANELS, 'low-t-men').map((p) => p.id)
    expect(ids).not.toContain('everlywell-womens-health')
    expect(ids).not.toContain('everlywell-womens-fertility')
    expect(ids).not.toContain('quest-menopause')
    expect(ids).not.toContain('labcorp-amh')
    expect(ids).not.toContain('labcorp-fasting-glucose')
    expect(ids).not.toContain('labcorp-lipids')
  })

  it('returns only the listing sold for androgen excess', () => {
    const matches = panelsForConcern(PANELS, 'androgen-excess-women')
    expect(matches.map((panel) => panel.id)).toEqual(['labcorp-pcos'])
    expect(matches.map((panel) => panel.name)).toEqual(['PCOS (PMOS) Hormone Test'])
  })

  it('does not place menopause or wellness panels under androgen excess', () => {
    const ids = panelsForConcern(PANELS, 'androgen-excess-women').map((panel) => panel.id)
    expect(ids).not.toContain('quest-menopause')
    expect(ids).not.toContain('labcorp-menopause')
    expect(ids).not.toContain('everlywell-womens-health')
    expect(ids).not.toContain('everlywell-womens-fertility')
  })
})
