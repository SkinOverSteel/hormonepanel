import type { Panel } from '../data/types'

function publishedFloor(count: number | string): number | null {
  if (typeof count === 'number') return count
  const match = /^(\d+)\+?$/.exec(count)
  return match ? Number(match[1]) : null
}

export function mappedMarkerSummary(
  panel: Pick<Panel, 'markers' | 'publishedMarkerCount'>,
): string | null {
  const published = panel.publishedMarkerCount
  if (published == null) return null
  const floor = publishedFloor(published)
  if (floor == null || panel.markers.length >= floor) return null
  return `${panel.markers.length} of ${published} markers mapped`
}
