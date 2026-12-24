import { ARTICLES_BY_SLUG } from './articles'
import { markerName } from './markers'
import { PANELS } from './panels'
import { PROVIDERS } from './providers'
import { panelTotalUsd } from '../lib/panelPrice'
import type { CollectionMethod } from './types'

/** Homepage copy and listings. Edit lastChecked dates and marker notes here. */

export const HOME_HERO_IMAGE_ALT =
  'Patient comparing hormone panel lab reference ranges and fees before ordering'

export type MarkerPreviewId =
  | 'freeTestosterone'
  | 'estradiol'
  | 'apob'
  | 'totalTestosterone'
  | 'mthfr'

export interface RangeMarkerPreview {
  kind: 'range'
  name: string
  note: string
  labCopy: string
  targetCopy: string
  rangeAriaLabel: string
}

export interface GenomicMarkerPreview {
  kind: 'genomic'
  name: string
  reportCopy: string
  interpretationCopy: string
}

export type MarkerPreview = RangeMarkerPreview | GenomicMarkerPreview

export const MARKER_PREVIEWS: Record<MarkerPreviewId, MarkerPreview> = {
  freeTestosterone: {
    kind: 'range',
    name: 'Free testosterone',
    note: 'Free testosterone is the bioavailable fraction; morning draws can vary from day to day.',
    labCopy: 'This free-testosterone example sits inside the illustrated lab interval.',
    targetCopy: 'The same free-testosterone value sits outside a hypothetical narrower target.',
    rangeAriaLabel:
      'Free testosterone example: the value sits inside the lab reference range and outside a hypothetical narrower target.',
  },
  estradiol: {
    kind: 'range',
    name: 'Estradiol',
    note: 'Assay sensitivity differs (LC-MS/MS vs immunoassay); cycle day and SHBG also change how a result reads.',
    labCopy: 'This estradiol example sits inside the illustrated lab interval.',
    targetCopy: 'The same estradiol value sits outside a hypothetical narrower target.',
    rangeAriaLabel:
      'Estradiol example: the value sits inside the lab reference range and outside a hypothetical narrower target.',
  },
  apob: {
    kind: 'range',
    name: 'ApoB',
    note: 'ApoB counts atherogenic particles; it is not the same measurement as standard LDL-C.',
    labCopy: 'This ApoB example sits inside the illustrated lab interval.',
    targetCopy: 'The same ApoB value sits outside a hypothetical narrower target.',
    rangeAriaLabel:
      'ApoB example: the value sits inside the lab reference range and outside a hypothetical narrower target.',
  },
  totalTestosterone: {
    kind: 'range',
    name: 'Total testosterone',
    note: 'Levels typically peak around 7–10 AM; a low result is usually confirmed with a repeat morning test.',
    labCopy: 'This total-testosterone example sits inside the illustrated lab interval.',
    targetCopy: 'The same total-testosterone value sits outside a hypothetical narrower target.',
    rangeAriaLabel:
      'Total testosterone example: the value sits inside the lab reference range and outside a hypothetical narrower target.',
  },
  mthfr: {
    kind: 'genomic',
    name: 'MTHFR',
    reportCopy: 'Gene named in a sample report.',
    interpretationCopy: 'Review the specific variant and clinical context.',
  },
}

export type HomePanelCategory = 'total-t' | 'comprehensive' | 'thyroid-hormones'

export const HOME_PANEL_FILTERS: { id: 'all' | HomePanelCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'total-t', label: 'Total T' },
  { id: 'comprehensive', label: 'Comprehensive' },
  { id: 'thyroid-hormones', label: 'Thyroid + Hormones' },
]

export interface HomePanelPreview {
  id: string
  provider: string
  name: string
  categories: HomePanelCategory[]
  collection: string
  markerLabels: string[]
  markerCountLabel: string
  totalUsd: number | null
  requiredFeeUsd: number | null
  priceNote: string
  lastChecked: string
  listingUrl: string
  affiliate: boolean
}

interface HomePanelSeed {
  id: string
  categories: HomePanelCategory[]
  lastChecked: string
}

/**
 * Swap this list to change the homepage comparison.
 * Quest Health Testosterone Test is seeded at $75 total, including the $6 required fee.
 */
const HOME_PANEL_SEEDS: HomePanelSeed[] = [
  { id: 'quest-total-t', categories: ['total-t'], lastChecked: '2026-11-23' },
  { id: 'labcorp-comprehensive-t', categories: ['comprehensive'], lastChecked: '2026-12-16' },
  { id: 'marek-comprehensive', categories: ['comprehensive', 'thyroid-hormones'], lastChecked: '2026-12-24' },
  { id: 'quest-menopause', categories: ['thyroid-hormones'], lastChecked: '2026-12-24' },
]

function collectionLabel(collection: CollectionMethod): string {
  if (collection === 'lab blood draw') return 'Lab blood draw'
  if (collection === 'at-home finger-stick') return 'Fingerstick'
  if (collection === 'at-home finger-stick and saliva') return 'Fingerstick and saliva'
  if (collection === 'at-home saliva') return 'Saliva'
  return 'Lab draw or at-home'
}

function markerCountLabel(panel: (typeof PANELS)[number]): string {
  if (panel.publishedMarkerCount != null) return `${panel.publishedMarkerCount} listed markers`
  const count = panel.markers.length
  return count === 1 ? '1 listed marker' : `${count} listed markers`
}

function previewFromSeed(seed: HomePanelSeed): HomePanelPreview {
  const panel = PANELS.find((item) => item.id === seed.id)
  if (!panel) throw new Error(`Homepage panel seed references unknown listing ${seed.id}`)
  return {
    id: panel.id,
    provider: PROVIDERS[panel.providerId].name,
    name: panel.name,
    categories: seed.categories,
    collection: collectionLabel(panel.collection),
    markerLabels: panel.markers.map(markerName),
    markerCountLabel: markerCountLabel(panel),
    totalUsd: panelTotalUsd(panel),
    requiredFeeUsd: panel.requiredFeeUsd,
    priceNote:
      panel.requiredFeeUsd && panel.requiredFeeUsd > 0
        ? `Includes $${panel.requiredFeeUsd} required fee`
        : panel.priceNote ?? (panel.requiredFeeUsd === null ? 'Required fees unconfirmed' : 'Required fees included'),
    lastChecked: seed.lastChecked,
    listingUrl: panel.sourceUrl,
    affiliate: panel.affiliate,
  }
}

export const HOME_PANELS: HomePanelPreview[] = HOME_PANEL_SEEDS.map(previewFromSeed)

export const HOME_GUIDE_SLUGS = [
  'mens-t-vs-broader-panel',
  'womens-cycle-perimenopause-panels',
  'thyroid-and-hormones-together',
] as const

export const HOME_GUIDES = HOME_GUIDE_SLUGS.map((slug) => {
  const guide = ARTICLES_BY_SLUG[slug]
  if (!guide) throw new Error(`Homepage guide seed references unknown article ${slug}`)
  return guide
})

export const HOME_FAQ = [
  {
    question: 'Are required lab fees included?',
    answer:
      'Listed totals add the seller’s test price and every required fee we can confirm for standard collection. Optional services, such as a mobile draw, can cost extra. Check the seller’s checkout total before you pay.',
  },
  {
    question: 'How are referral links funded?',
    answer:
      'Some outbound listing links may be referral links. We label paid links beside the listing. Referral fees contribute zero to directory ranking, and we sell no tests of our own.',
  },
  {
    question: 'Do hormone panels diagnose a condition?',
    answer:
      'No. Hormone results do not diagnose a condition. Use this site to compare what a panel includes and what it costs, then discuss results with a licensed clinician.',
  },
  {
    question: 'Why can the same result sit inside one range and outside another?',
    answer:
      'A lab prints its own reference interval. A narrower target is a separate, hypothetical comparison. Use the interval on your own report, and review personal targets with your clinician.',
  },
] as const

export const CHECKLIST_OFFER = {
  heading: 'Timing & Prep Checklist + Clinician Worksheet',
  lead: 'A free, printable prep list and a blank worksheet for questions to take to your clinician. No popup, and email is optional.',
  instantViewLabel: 'View checklist now',
  emailLabel: 'Email for a printable copy and price-drop alerts',
  emailHint: 'Optional. Stored on this device only; this page does not send mail.',
  submitLabel: 'Save printable copy',
  items: [
    'Confirm whether the draw should be in the morning, roughly 7–10 a.m.',
    'Ask whether fasting is required, and follow the lab’s instructions.',
    'Note cycle day if you are testing estradiol, FSH, LH, or progesterone.',
    'List medicines and supplements, including biotin, before the draw.',
    'Keep the full report, units, and the lab’s own reference interval with your questions.',
  ],
} as const

export const GENETIC_TESTING_PAGE = {
  title: 'Genetic testing reports',
  description:
    'What direct-to-consumer genetic reports typically list, why MTHFR needs clinical context, and where to read a public MedlinePlus overview.',
  lead: 'A consumer genetic report usually names genes and variants. It does not diagnose a condition, and it is not a substitute for a clinician who knows your history.',
  covers: [
    'Which genes or variants the laboratory chose to report.',
    'The laboratory’s own wording for a result, which can differ from another company’s report.',
    'Limits of the test, including variants the assay may not detect.',
  ],
  mthfr:
    'MTHFR is a common example. A report may name the gene or a variant such as C677T. That label is not a diagnosis. Interpretation depends on the specific variant, other findings, and clinical context.',
  medlinePlus: {
    href: 'https://medlineplus.gov/genetics/understanding/testing/genetictesting/',
    label: 'MedlinePlus overview of genetic testing',
  },
} as const
