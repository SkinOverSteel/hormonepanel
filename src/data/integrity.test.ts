import { describe, it, expect } from 'vitest'
import { MARKERS, MARKERS_BY_ID } from './markers'
import { CONCERNS, CONCERNS_BY_ID } from './concerns'
import { isProviderListing } from './providers'
import { PANELS } from './panels'
import { METABOLIC_PANELS, METABOLIC_PANELS_BY_ID } from './metabolicPanels'
import { GRADE_META } from './types'

// Referential-integrity guards over the real datasets. These protect the site's
// core promise of accuracy: a content edit that mistypes a marker id, duplicates
// an entry, or references a marker that no longer exists would silently drop or
// misroute information in the UI. These tests fail loudly instead.

const MARKER_IDS = new Set(MARKERS.map((m) => m.id))
const VALID_GRADES = new Set(Object.keys(GRADE_META))

function expectNoDuplicates(ids: string[], label: string) {
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i)
  expect(dupes, `${label} has duplicate ids: ${dupes.join(', ')}`).toEqual([])
}

describe('markers dataset', () => {
  it('has at least one marker', () => {
    expect(MARKERS.length).toBeGreaterThan(0)
  })

  it('has unique marker ids', () => {
    expectNoDuplicates(MARKERS.map((m) => m.id), 'MARKERS')
  })

  it('every graded marker has a valid evidence grade', () => {
    for (const m of MARKERS) {
      if (m.grade == null) continue
      expect(VALID_GRADES.has(m.grade), `marker ${m.id} grade ${m.grade}`).toBe(true)
    }
  })

  it('leaves VLDL and salivary DHEA ungraded until a sourced review supplies a grade', () => {
    for (const id of ['vldl-c', 'dhea-saliva']) {
      expect(MARKERS_BY_ID[id], id).toBeDefined()
      expect(MARKERS_BY_ID[id]?.grade, id).toBeUndefined()
    }
  })

  it('records sourced grades for the reviewed lipid, thyroid, and androgen markers', () => {
    expect(MARKERS_BY_ID['total-cholesterol']?.grade).toBe('A')
    expect(MARKERS_BY_ID['ldl-c']?.grade).toBe('A')
    expect(MARKERS_BY_ID.apob?.grade).toBe('B')
    expect(MARKERS_BY_ID['tpo-ab']?.grade).toBe('B')
    expect(MARKERS_BY_ID['free-t-percent']?.grade).toBe('B')
    expect(MARKERS_BY_ID['ohp-17']?.grade).toBe('B')
  })

  it('MARKERS_BY_ID maps every marker by its id', () => {
    for (const m of MARKERS) {
      expect(MARKERS_BY_ID[m.id]).toBe(m)
    }
    expect(Object.keys(MARKERS_BY_ID).length).toBe(MARKERS.length)
  })
})

describe('concerns dataset', () => {
  it('has unique concern ids', () => {
    expectNoDuplicates(CONCERNS.map((c) => c.id), 'CONCERNS')
  })

  it('every core and supporting marker references a real marker id', () => {
    for (const c of CONCERNS) {
      for (const id of [...c.coreMarkers, ...c.supportingMarkers]) {
        expect(MARKER_IDS.has(id), `concern ${c.id} references unknown marker ${id}`).toBe(true)
      }
    }
  })

  it('does not list the same marker as both core and supporting', () => {
    for (const c of CONCERNS) {
      const overlap = c.coreMarkers.filter((m) => c.supportingMarkers.includes(m))
      expect(overlap, `concern ${c.id} lists markers as both core and supporting`).toEqual([])
    }
  })

  it('CONCERNS_BY_ID maps every concern by its id', () => {
    for (const c of CONCERNS) {
      expect(CONCERNS_BY_ID[c.id]).toBe(c)
    }
  })
})

describe('panels dataset', () => {
  it('has unique panel ids', () => {
    expectNoDuplicates(PANELS.map((p) => p.id), 'PANELS')
  })

  it('every panel references only real marker ids', () => {
    for (const p of PANELS) {
      for (const id of p.markers) {
        expect(MARKER_IDS.has(id), `panel ${p.id} references unknown marker ${id}`).toBe(true)
      }
    }
  })

  it('keeps product sources on their named provider’s domain', () => {
    for (const panel of PANELS) {
      expect(isProviderListing(panel.providerId, panel.sourceUrl), panel.id).toBe(true)
    }
  })

  it.each([
    'https://marekdiagnostics.com/products/example',
    'https://everlywell.com.example.org/products/example',
    'https://everlywell.com@other.example/products/example',
    'http://everlywell.com/products/example',
    'https://everlywell.com/',
    '',
  ])('rejects a mismatched or invalid Everlywell listing %s', (url) => {
    expect(isProviderListing('everlywell', url)).toBe(false)
  })

  it('checks fees, prices, calendar dates and marketed concerns', () => {
    for (const p of PANELS) {
      for (const amount of [p.priceUsd, p.requiredFeeUsd]) {
        if (amount == null) continue
        expect(Number.isFinite(amount) && amount >= 0, p.id).toBe(true)
      }
      expect(p.feeNote.trim().length, p.id).toBeGreaterThan(10)
      if (p.requiredFeeUsd == null) expect(p.feeVerified, p.id).toBeNull()
      else {
        expect(p.feeVerified, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        if (p.requiredFeeUsd === 0) expect(p.feeNote, p.id).toMatch(/includ/i)
      }
      expect(p.lastVerified, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      const date = new Date(p.lastVerified + 'T00:00:00Z')
      expect(date.toISOString().slice(0, 10), p.id).toBe(p.lastVerified)
      expect(date.getTime(), p.id).toBeLessThanOrEqual(Date.now())
      for (const id of p.marketedFor) expect(CONCERNS_BY_ID[id], p.id).toBeDefined()
    }
  })

  it('maps only the seller-named PCOS results and leaves free T assay unset', () => {
    const panel = PANELS.find((p) => p.id === 'labcorp-pcos')
    expect(panel?.markers).toEqual([
      'tsh',
      'total-t',
      'free-t-percent',
      'free-t',
      'lh',
      'fsh',
      'prolactin',
      'ohp-17',
      'dhea-s',
      'shbg',
      'estradiol',
      'amh',
    ])
    expect(panel?.assay).toBeUndefined()
    expect(panel?.priceUsd).toBe(589)
    expect(panel?.requiredFeeUsd).toBe(0)
  })

})

describe('metabolic panels dataset', () => {
  it('has unique ids', () => {
    expectNoDuplicates(METABOLIC_PANELS.map((p) => p.id), 'METABOLIC_PANELS')
  })

  it('every metabolic panel references only real marker ids and has a valid grade', () => {
    for (const p of METABOLIC_PANELS) {
      expect(p.markers.length).toBeGreaterThan(0)
      for (const id of p.markers) {
        expect(MARKER_IDS.has(id), `metabolic panel ${p.id} references unknown marker ${id}`).toBe(true)
      }
      expect(VALID_GRADES.has(p.grade), `metabolic panel ${p.id} grade ${p.grade}`).toBe(true)
    }
  })

  it('METABOLIC_PANELS_BY_ID maps every panel by its id', () => {
    for (const p of METABOLIC_PANELS) {
      expect(METABOLIC_PANELS_BY_ID[p.id]).toBe(p)
    }
  })
})
