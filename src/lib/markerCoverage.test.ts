import { describe, expect, it } from 'vitest'
import { CONCERNS } from '../data/concerns'
import { MARKERS_BY_ID } from '../data/markers'
import { PANELS } from '../data/panels'
import { analyzePanelForConcern } from './completeness'
import { mappedMarkerSummary } from './markerCoverage'

describe('panel marker coverage', () => {
  it('maps every listing marker to the shared glossary', () => {
    for (const panel of PANELS) {
      for (const id of panel.markers) {
        expect(MARKERS_BY_ID[id], `${panel.id} references ${id}`).toBeDefined()
      }
    }
  })

  it('attaches Labcorp lipid markers named in the listing notes', () => {
    const panel = PANELS.find((item) => item.id === 'labcorp-lipids')!
    expect(panel.markers).toEqual([
      'triglycerides',
      'hdl-c',
      'total-cholesterol',
      'ldl-c',
      'vldl-c',
    ])
    expect(panel.markers).not.toContain('apob')
  })

  it('attaches ApoB only where the seller listing names it', () => {
    const withApob = PANELS.filter((panel) => panel.markers.includes('apob')).map((panel) => panel.id)
    expect(withApob).toEqual(['marek-comprehensive'])
    expect(PANELS.find((panel) => panel.id === 'labcorp-lipids')?.markers).not.toContain('apob')
    expect(PANELS.find((panel) => panel.id === 'marek-base')?.markers).not.toContain('apob')
  })

  it('keeps reflex free T4 off the Quest menopause marker list', () => {
    const quest = PANELS.find((panel) => panel.id === 'quest-menopause')!
    expect(quest.markers).toEqual(['estradiol', 'fsh', 'lh', 'tsh', 'prolactin'])
    expect(quest.markers).not.toContain('free-t4')
    expect(quest.notes).toMatch(/reflex/)
  })

  it('maps salivary DHEA separately from blood DHEA-S', () => {
    const womens = PANELS.find((panel) => panel.id === 'everlywell-womens-health')!
    expect(womens.markers).toContain('dhea-saliva')
    expect(womens.markers).toContain('tpo-ab')
    expect(womens.markers).not.toContain('dhea-s')
  })

  it('shows mapped counts only when the seller published a higher count', () => {
    const marek = PANELS.find((panel) => panel.id === 'marek-comprehensive')!
    const womens = PANELS.find((panel) => panel.id === 'everlywell-womens-health')!
    const lipids = PANELS.find((panel) => panel.id === 'labcorp-lipids')!
    expect(mappedMarkerSummary(marek)).toBe('23 of 80+ markers mapped')
    expect(mappedMarkerSummary(womens)).toBeNull()
    expect(mappedMarkerSummary(lipids)).toBeNull()
  })

  it('does not change concern completeness scores when lipid extras are mapped', () => {
    const lipids = PANELS.find((panel) => panel.id === 'labcorp-lipids')!
    const metabolic = CONCERNS.find((concern) => concern.id === 'metabolic-glp1')!
    const analysis = analyzePanelForConcern(lipids, metabolic)
    expect(analysis.coverage).toBe(50)
    expect(analysis.relevantCount).toBe(2)
    expect(analysis.coreHave).toEqual(['triglycerides', 'hdl-c'])
    expect(analysis.extras.sort()).toEqual(['ldl-c', 'total-cholesterol', 'vldl-c'])

    for (const concern of CONCERNS) {
      for (const panel of PANELS) {
        const result = analyzePanelForConcern(panel, concern)
        expect(result.coverage).toBeGreaterThanOrEqual(0)
        expect(result.relevantCount).toBe(result.coreHave.length + result.supportHave.length)
      }
    }
  })
})
