import { describe, expect, it } from 'vitest'
import { daysSinceChecked, freshnessBadge } from './freshness'

const noonUtc = (isoDate: string) => new Date(`${isoDate}T12:00:00Z`)

describe('freshnessBadge', () => {
  it('counts whole UTC days from the ISO check date', () => {
    expect(daysSinceChecked('2026-11-23', noonUtc('2026-12-24'))).toBe(31)
    expect(daysSinceChecked('2026-12-24', noonUtc('2026-12-24'))).toBe(0)
  })

  it('labels a check within 30 days as verified', () => {
    expect(freshnessBadge('2026-12-16', noonUtc('2026-12-24'))).toEqual({
      daysAgo: 8,
      tone: 'fresh',
      label: 'Verified 8 days ago',
    })
    expect(freshnessBadge('2026-11-24', noonUtc('2026-12-24')).label).toBe('Verified 30 days ago')
  })

  it('marks a check older than 30 days as review due', () => {
    expect(freshnessBadge('2026-11-23', noonUtc('2026-12-24'))).toEqual({
      daysAgo: 31,
      tone: 'stale',
      label: 'Review due',
    })
  })
})
