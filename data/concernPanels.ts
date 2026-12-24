// Explicit concern-to-panel mapping. A panel belongs under a concern only when
// it is listed here. Marker overlap is not enough: a women's test can include
// total testosterone and still stay off the men's concern.
//
// /find and /compare both read this map. Keep panel.marketedFor in listings.ts
// identical so older records stay consistent.

export const CONCERN_PANEL_IDS = {
  'low-t-men': [
    'quest-total-t',
    'labcorp-total-t',
    'labcorp-comprehensive-t',
    'everlywell-mens-health',
    'everlywell-testosterone',
    'marek-comprehensive',
    'marek-base',
  ],
  // No current catalog listing is sold as a PCOS or androgen-excess test.
  // Marker overlap is not enough to place a menopause or wellness panel here.
  'androgen-excess-women': [],
  perimenopause: [
    'quest-menopause',
    'labcorp-menopause',
    'everlywell-womens-health',
    'everlywell-womens-fertility',
  ],
  'fertility-women': ['everlywell-womens-fertility', 'labcorp-amh'],
  'thyroid-plus-hormones': ['marek-comprehensive'],
  'general-wellness': [
    'quest-total-t',
    'everlywell-mens-health',
    'marek-comprehensive',
    'marek-base',
    'everlywell-womens-health',
  ],
  'metabolic-glp1': ['labcorp-fasting-glucose', 'labcorp-lipids'],
} as const

export type MappedConcernId = keyof typeof CONCERN_PANEL_IDS

export function isMappedConcernId(id: string): id is MappedConcernId {
  return Object.prototype.hasOwnProperty.call(CONCERN_PANEL_IDS, id)
}

export function panelIdsForConcern(concernId: string): readonly string[] | null {
  if (concernId === 'all') return null
  if (!isMappedConcernId(concernId)) return []
  return CONCERN_PANEL_IDS[concernId]
}

export function panelMatchesConcern(
  panel: { id: string },
  concernId: string,
): boolean {
  const ids = panelIdsForConcern(concernId)
  return ids === null || ids.includes(panel.id)
}

export function panelsForConcern<T extends { id: string }>(
  panels: readonly T[],
  concernId: string,
): T[] {
  return panels.filter((panel) => panelMatchesConcern(panel, concernId))
}
