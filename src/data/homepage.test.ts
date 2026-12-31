import { describe, expect, it } from 'vitest'
import { PANELS } from './panels'
import { HOME_FAQ, HOME_PANELS, MARKER_PREVIEWS } from './homepage'

describe('homepage config', () => {
  it('gives each range marker a distinct note and range copy', () => {
    const notes = Object.values(MARKER_PREVIEWS)
      .filter((preview) => preview.kind === 'range')
      .map((preview) => preview.note)
    expect(new Set(notes).size).toBe(notes.length)
    expect(notes.join(' ')).not.toMatch(/Example falls within the shown lab interval/)
  })

  it('seeds the Quest Health testosterone listing at $75 with the $6 fee', () => {
    const quest = HOME_PANELS.find((panel) => panel.id === 'quest-total-t')
    expect(quest).toMatchObject({
      provider: 'Quest Health',
      name: 'Testosterone Test',
      totalUsd: 75,
      requiredFeeUsd: 6,
      lastChecked: PANELS.find((panel) => panel.id === 'quest-total-t')?.lastVerified,
    })
  })

  it('uses each listing verification date for homepage freshness', () => {
    for (const preview of HOME_PANELS) {
      expect(preview.lastChecked).toBe(PANELS.find((panel) => panel.id === preview.id)?.lastVerified)
    }
  })

  it('covers the homepage FAQ topics used in structured data', () => {
    expect(HOME_FAQ.map((item) => item.question)).toEqual([
      'Are required lab fees included?',
      'How are referral links funded?',
      'Do hormone panels diagnose a condition?',
      'Why can the same result sit inside one range and outside another?',
    ])
  })
})
