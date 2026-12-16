export const SOURCES = {
  'lab-results': {
    publisher: 'MedlinePlus · U.S. National Library of Medicine',
    title: 'How to Understand Your Lab Results',
    url: 'https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/',
  },
  'testosterone-guideline': {
    publisher: 'Endocrine Society · 2018',
    title: 'Testosterone Therapy in Men With Hypogonadism',
    url: 'https://www.endocrine.org/clinical-practice-guidelines/testosterone-therapy',
  },
  'menopause-guideline': {
    publisher: 'NICE · NG23',
    title: 'Menopause: identification and management',
    url: 'https://www.nice.org.uk/guidance/ng23/chapter/recommendations#identifying-perimenopause-and-menopause',
  },
  'ovarian-reserve': {
    publisher: 'American Society for Reproductive Medicine · 2020',
    title: 'Testing and interpreting measures of ovarian reserve',
    url: 'https://www.asrm.org/practice-guidance/practice-committee-documents/testing-and-interpreting-measures-of-ovarian-reserve-a-committee-opinion-2020/',
  },
  'thyroid-guideline': {
    publisher: 'NICE · NG145',
    title: 'Thyroid disease: assessment and management',
    url: 'https://www.nice.org.uk/guidance/ng145/chapter/recommendations#tests-when-thyroid-dysfunction-is-suspected',
  },
  'thyroid-screening': {
    publisher: 'U.S. Preventive Services Task Force · 2015',
    title: 'Thyroid Dysfunction: Screening',
    url: 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/thyroid-dysfunction-screening',
  },
  'labcorp-panel': {
    publisher: 'Labcorp OnDemand · seller listing',
    title: 'Comprehensive Testosterone Test',
    url: 'https://www.ondemand.labcorp.com/lab-tests/comprehensive-testosterone-test',
  },
  'marek-panel': {
    publisher: 'Marek Diagnostics · seller listing',
    title: 'Total Health Panel — Comprehensive',
    url: 'https://marekdiagnostics.com/products/total-health-panel-comprehensive',
  },
} as const

export type SourceId = keyof typeof SOURCES
