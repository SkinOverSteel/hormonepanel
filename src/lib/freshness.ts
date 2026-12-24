const DAY_MS = 86_400_000
export const FRESHNESS_WINDOW_DAYS = 30

export type FreshnessTone = 'fresh' | 'stale'

export interface FreshnessBadge {
  daysAgo: number
  tone: FreshnessTone
  label: string
}

function utcDay(isoDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) throw new Error(`Expected an ISO date, got ${isoDate}`)
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function utcToday(now: Date): number {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
}

/** Whole UTC calendar days since an ISO `YYYY-MM-DD` check date. */
export function daysSinceChecked(lastChecked: string, now = new Date()): number {
  return Math.max(0, Math.round((utcToday(now) - utcDay(lastChecked)) / DAY_MS))
}

export function freshnessBadge(lastChecked: string, now = new Date()): FreshnessBadge {
  const daysAgo = daysSinceChecked(lastChecked, now)
  if (daysAgo <= FRESHNESS_WINDOW_DAYS) {
    const unit = daysAgo === 1 ? 'day' : 'days'
    return {
      daysAgo,
      tone: 'fresh',
      label: daysAgo === 0 ? 'Verified today' : `Verified ${daysAgo} ${unit} ago`,
    }
  }
  return { daysAgo, tone: 'stale', label: 'Review due' }
}
