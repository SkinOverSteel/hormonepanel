// Marker guides that already have /tests/<id> pages. New glossary entries stay
// off the Next catalog until a guide is written, so this change adds no pages.
export const CATALOG_MARKER_IDS = [
  'total-t',
  'free-t',
  'shbg',
  'albumin',
  'estradiol',
  'fsh',
  'lh',
  'prolactin',
  'tsh',
  'free-t4',
  'free-t3',
  'cortisol',
  'dhea-s',
  'progesterone',
  'amh',
  'psa',
  'hba1c',
  'fasting-glucose',
  'fasting-insulin',
  'homa-ir',
  'triglycerides',
  'hdl-c',
] as const

export function isCatalogMarker(id: string): boolean {
  return (CATALOG_MARKER_IDS as readonly string[]).includes(id)
}
