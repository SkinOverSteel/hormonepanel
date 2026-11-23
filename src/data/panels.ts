import type { Panel } from './types'

// ─────────────────────────────────────────────────────────────────────────────
// DATA INTEGRITY NOTE
//
// Entries below were verified against each seller's own live product page on the
// `lastVerified` date. Prices, marker lists, collection methods, and policies are
// transcribed from those pages. DTC pricing changes often (and promotions come
// and go), so re-verify on a rolling schedule — the per-row `lastVerified` date
// tells a reader how fresh each row is. Ranking is always by transparency /
// accreditation criteria, never by affiliate payout.
//
// `affiliate: true` marks sellers that run an affiliate program we intend to use;
// until the site is live with those relationships in place, outbound links are
// plain links. The disclosure copy explains that a fee only applies if you buy
// after clicking, and never changes your price or our ranking.
// ─────────────────────────────────────────────────────────────────────────────

export const DATA_IS_PLACEHOLDER = false

export const PANELS: Panel[] = [
  {
    id: 'quest-total-t',
    seller: 'Quest Health / questhealth.com',
    name: 'Testosterone Test',
    markers: ['total-t'],
    collection: 'lab blood draw',
    priceUsd: 69,
    priceNote: '+ $6 physician service fee. In-home collection (Quest Mobile) +$99 where available.',
    turnaround: 'Results in 3–5 business days',
    physicianReview: true,
    hsaFsaEligible: 'yes',
    cliaLab: true,
    marketedFor: ['low-t-men', 'general-wellness'],
    affiliate: false,
    sourceUrl: 'https://www.questhealth.com/product/testosterone-test/15983M.html',
    lastVerified: '2025-11-23',
    notes:
      'Total testosterone only — no SHBG, so free T cannot be calculated from this test alone. In-person draw at a Quest location (not in AZ, HI, PR). Morning, fasting 8–12h required. Ages 18–100.',
  },
  {
    id: 'labcorp-total-t',
    seller: 'Labcorp OnDemand / ondemand.labcorp.com',
    name: 'Total Testosterone Test',
    markers: ['total-t'],
    collection: 'lab blood draw',
    priceUsd: 69,
    turnaround: '1 day from when your sample arrives at the lab',
    physicianReview: true,
    hsaFsaEligible: 'yes',
    cliaLab: true,
    marketedFor: ['low-t-men'],
    affiliate: false,
    sourceUrl: 'https://www.ondemand.labcorp.com/lab-tests/total-testosterone-blood-test',
    lastVerified: '2025-11-23',
    notes:
      'Total testosterone only; reports up to 1500 ng/dL (anything higher shows as ">1500"). In-person draw at a Labcorp location. Clinically offered for individuals assigned male at birth. Fast turnaround.',
  },
  {
    id: 'labcorp-comprehensive-t',
    seller: 'Labcorp OnDemand / ondemand.labcorp.com',
    name: 'Comprehensive Testosterone Test',
    markers: ['total-t', 'free-t', 'shbg', 'albumin'],
    collection: 'lab blood draw',
    priceUsd: 159,
    turnaround: '1 day from when your sample arrives at the lab',
    physicianReview: true,
    hsaFsaEligible: 'yes',
    cliaLab: true,
    marketedFor: ['low-t-men'],
    affiliate: false,
    sourceUrl: 'https://www.ondemand.labcorp.com/lab-tests/comprehensive-testosterone-test',
    lastVerified: '2025-11-23',
    notes:
      'Measures total testosterone, albumin and SHBG, and calculates free testosterone — the right ingredients to read a borderline total. Free T is calculated, not directly measured. Pause high-dose biotin 72h before. Morning draw recommended. AMAB only.',
  },
  {
    id: 'everlywell-mens-health',
    seller: 'Everlywell / everlywell.com',
    name: "Men's Health Test",
    markers: ['total-t', 'cortisol', 'dhea-s', 'estradiol'],
    collection: 'at-home finger-stick',
    priceUsd: 249,
    priceNote:
      '+ $15 per-request clinician review fee (or Lab Pass membership). Price did not render as text on the live page on our last check; confirm at checkout.',
    turnaround: 'Typically 10–14 days after you order, including shipping',
    physicianReview: true,
    hsaFsaEligible: 'yes',
    cliaLab: true,
    marketedFor: ['low-t-men', 'general-wellness'],
    affiliate: true,
    sourceUrl: 'https://www.everlywell.com/products/mens-health-test/',
    lastVerified: '2025-11-23',
    notes:
      'At-home collection using a saliva AND finger-prick sample — note that salivary hormone measurement differs from a venous blood draw, which matters for how results compare to clinic labs. Does not include SHBG, so free T is not calculated. For men 18+, not available in NY.',
  },
  {
    id: 'everlywell-testosterone',
    seller: 'Everlywell / everlywell.com',
    name: 'Testosterone Test',
    markers: ['total-t'],
    collection: 'at-home finger-stick',
    priceUsd: null,
    priceNote: 'Price did not render as text on the live page on our last check; confirm on the seller page.',
    turnaround: 'Typically 10–14 days after you order, including shipping',
    physicianReview: true,
    hsaFsaEligible: 'yes',
    cliaLab: true,
    marketedFor: ['low-t-men'],
    affiliate: true,
    sourceUrl: 'https://www.everlywell.com/everywhere/kits/testosterone-test/',
    lastVerified: '2025-11-23',
    notes:
      'Single-marker total testosterone from one at-home morning finger-prick. No SHBG, so no calculated free T. Convenient, but a single at-home total is a screen, not a confirmation.',
  },
  {
    id: 'marek-comprehensive',
    seller: 'Marek Diagnostics / marekdiagnostics.com',
    name: 'Total Health Panel — Comprehensive',
    markers: [
      'total-t',
      'free-t',
      'shbg',
      'estradiol',
      'lh',
      'fsh',
      'prolactin',
      'tsh',
      'free-t4',
      'free-t3',
      'dhea-s',
      'cortisol',
      'hba1c',
      'psa',
    ],
    collection: 'lab blood draw',
    priceUsd: 495,
    priceNote: 'Regular price; promotional discounts appear from time to time at checkout.',
    turnaround: 'Typically within 14 business days',
    physicianReview: true,
    hsaFsaEligible: 'yes',
    cliaLab: true,
    marketedFor: ['low-t-men', 'thyroid-plus-hormones', 'general-wellness'],
    affiliate: true,
    sourceUrl: 'https://marekdiagnostics.com/products/total-health-panel-comprehensive',
    lastVerified: '2025-11-23',
    notes:
      '80+ biomarkers. Notably uses the better assays where it counts: total T by LC/MS, free T by equilibrium dialysis, and sensitive estradiol by LC-MS/MS — the methods we recommend. In-person blood draw at partnered labs (2,000+ US locations). Not available in NY, NJ, RI, HI. Optional paid coaching add-on.',
  },
  {
    id: 'marek-base',
    seller: 'Marek Diagnostics / marekdiagnostics.com',
    name: 'Base Lab Panel (male)',
    markers: ['total-t', 'free-t', 'shbg', 'estradiol', 'lh', 'fsh', 'tsh', 'free-t4', 'hba1c', 'psa'],
    collection: 'lab blood draw',
    priceUsd: 250,
    priceNote: 'Regular price; promotional discounts appear from time to time at checkout.',
    turnaround: 'Typically within 14 business days',
    physicianReview: true,
    hsaFsaEligible: 'yes',
    cliaLab: true,
    marketedFor: ['low-t-men', 'general-wellness'],
    affiliate: true,
    sourceUrl: 'https://marekdiagnostics.com/products/basic-male-panel-package',
    lastVerified: '2025-11-23',
    notes:
      'A foundational male panel. Uses the standard (ECLIA) estradiol assay and a calculated free T — the page itself flags that sensitive estradiol is preferable for males. Includes LH/FSH and SHBG. No prolactin or DHEA-S. In-person draw at partnered labs.',
  },
]
