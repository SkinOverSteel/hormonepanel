import { describe, it, expect } from 'vitest'
import { MARKERS, MARKERS_BY_ID } from './markers'
import { CONCERNS, CONCERNS_BY_ID } from './concerns'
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

  it('every marker has a valid evidence grade', () => {
    for (const m of MARKERS) {
      expect(VALID_GRADES.has(m.grade), `marker ${m.id} grade ${m.grade}`).toBe(true)
    }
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

  it('every panel has a non-negative price or an explicit null', () => {
    for (const p of PANELS) {
      if (p.priceUsd !== null) {
        expect(p.priceUsd, `panel ${p.id} price`).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('every panel has a source url and a last-verified date', () => {
    for (const p of PANELS) {
      expect(p.sourceUrl, `panel ${p.id} sourceUrl`).toMatch(/^https?:\/\//)
      expect(p.lastVerified, `panel ${p.id} lastVerified`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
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
