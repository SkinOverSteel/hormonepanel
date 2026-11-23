import type { Panel } from './types'

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTANT — DATA INTEGRITY NOTE
//
// The entries below are STRUCTURAL PLACEHOLDERS. Prices, marker lists, and
// policies are illustrative and must be re-verified against each seller's own
// live product page before this table is shown as fact in production. The
// `lastVerified` date and `DATA_IS_PLACEHOLDER` flag exist precisely so we
// never present unverified numbers as confirmed. Ranking is always by
// transparency/accreditation criteria — never by affiliate payout.
//
// To go live: verify each listing, update values + lastVerified, and set
// DATA_IS_PLACEHOLDER to false.
// ─────────────────────────────────────────────────────────────────────────────

export const DATA_IS_PLACEHOLDER = true

export const PANELS: Panel[] = [
  {
    id: 'quest-mens-basic',
    seller: 'Quest / questhealth.com',
    name: "Men's Basic Hormone Panel (example)",
    markers: ['total-t', 'tsh'],
    collection: 'lab blood draw',
    priceUsd: null,
    priceNote: 'Verify current list price on seller page.',
    turnaround: 'Typically a few business days',
    physicianReview: true,
    hsaFsaEligible: 'varies',
    cliaLab: true,
    marketedFor: ['low-t-men', 'general-wellness'],
    affiliate: false,
    sourceUrl: 'https://www.questhealth.com/',
    lastVerified: 'not yet verified',
    notes:
      'Large national CLIA lab with in-person draw sites. Exact panel contents and price must be confirmed.',
  },
  {
    id: 'labcorp-ondemand-t',
    seller: 'Labcorp OnDemand / labcorp.com',
    name: 'Testosterone Test (example)',
    markers: ['total-t'],
    collection: 'lab blood draw',
    priceUsd: null,
    priceNote: 'Verify current list price on seller page.',
    turnaround: 'Typically a few business days',
    physicianReview: true,
    hsaFsaEligible: 'varies',
    cliaLab: true,
    marketedFor: ['low-t-men'],
    affiliate: false,
    sourceUrl: 'https://www.ondemand.labcorp.com/',
    lastVerified: 'not yet verified',
    notes: 'National CLIA lab. Confirm whether this is total only vs. total + free/SHBG.',
  },
  {
    id: 'everlywell-mens-health',
    seller: 'Everlywell / everlywell.com',
    name: "Men's Health Test (example)",
    markers: ['total-t', 'estradiol', 'dhea-s', 'cortisol'],
    collection: 'at-home finger-stick',
    priceUsd: null,
    priceNote: 'Verify current list price on seller page.',
    turnaround: 'Typically ~1 week after the lab receives the sample',
    physicianReview: true,
    hsaFsaEligible: 'varies',
    cliaLab: true,
    marketedFor: ['low-t-men', 'general-wellness'],
    affiliate: true,
    sourceUrl: 'https://www.everlywell.com/',
    lastVerified: 'not yet verified',
    notes:
      'At-home collection. Confirm testosterone assay type and whether SHBG/albumin are included for accurate free-T.',
  },
  {
    id: 'marek-comprehensive',
    seller: 'Marek Health / marekhealth.com',
    name: 'Comprehensive Hormone Panel (example)',
    markers: ['total-t', 'free-t', 'shbg', 'estradiol', 'lh', 'fsh', 'prolactin', 'tsh', 'hba1c'],
    collection: 'lab blood draw',
    priceUsd: null,
    priceNote: 'Verify current list price on seller page.',
    turnaround: 'Varies',
    physicianReview: true,
    hsaFsaEligible: 'varies',
    cliaLab: true,
    marketedFor: ['low-t-men', 'thyroid-plus-hormones'],
    affiliate: true,
    sourceUrl: 'https://marekhealth.com/',
    lastVerified: 'not yet verified',
    notes:
      'Optimization-oriented service with broad panels and coaching. Confirm exact markers, assay methods (sensitive estradiol?), and price.',
  },
  {
    id: 'everlywell-womens-fertility',
    seller: 'Everlywell / everlywell.com',
    name: "Women's Fertility / Perimenopause Test (example)",
    markers: ['fsh', 'lh', 'estradiol', 'tsh', 'prolactin'],
    collection: 'at-home finger-stick',
    priceUsd: null,
    priceNote: 'Verify current list price on seller page.',
    turnaround: 'Typically ~1 week after the lab receives the sample',
    physicianReview: true,
    hsaFsaEligible: 'varies',
    cliaLab: true,
    marketedFor: ['perimenopause', 'fertility-women'],
    affiliate: true,
    sourceUrl: 'https://www.everlywell.com/',
    lastVerified: 'not yet verified',
    notes: 'Cycle timing strongly affects these results — confirm the kit’s timing instructions.',
  },
]
