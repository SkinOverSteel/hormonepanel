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
  'adrenal-timing': {
    publisher: 'NICE · NG243, recommendations 1.2.9 and 1.2.12',
    title: 'Adrenal insufficiency – morning sampling and oral oestrogen',
    url: 'https://www.nice.org.uk/guidance/ng243/chapter/Recommendations',
  },
  'adrenal-guidance': {
    publisher: 'Endocrine Society',
    title: 'Primary Adrenal Insufficiency',
    url: 'https://www.endocrine.org/clinical-practice-guidelines/primary-adrenal-insufficiency',
  },
  dhes1: {
    publisher: 'Mayo Clinic Laboratories',
    title: 'Dehydroepiandrosterone Sulfate, Serum',
    url: 'https://www.mayocliniclabs.com/test-catalog/Overview/113595',
  },
  'dhea-half-life': {
    publisher: 'Labcorp · 004020',
    title: 'Dehydroepiandrosterone (DHEA) Sulfate',
    url: 'https://www.labcorp.com/tests/004020/dehydroepiandrosterone-dhea-sulfate',
  },
  'adrenal-fatigue': {
    publisher: 'Endocrine Society',
    title: 'Adrenal Fatigue',
    url: 'https://www.endocrine.org/patient-engagement/endocrine-library/adrenal-fatigue',
  },
  'genetics-overview': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'What is genetic testing?',
    url: 'https://medlineplus.gov/genetics/understanding/testing/genetictesting/',
  },
  'genetics-test-types': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'What are the different types of genetic tests?',
    url: 'https://medlineplus.gov/genetics/understanding/testing/types/',
  },
  'genetics-results': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'What do the results of genetic tests mean?',
    url: 'https://medlineplus.gov/genetics/understanding/testing/interpretingresults/',
  },
  'genetics-validity': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'How can I be sure a genetic test is valid and useful?',
    url: 'https://medlineplus.gov/genetics/understanding/testing/validtest/',
  },
  'genetics-dtc': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'What is direct-to-consumer genetic testing?',
    url: 'https://medlineplus.gov/genetics/understanding/dtcgenetictesting/directtoconsumer/',
  },
  'genetics-dtc-results': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'What do the results of direct-to-consumer genetic testing mean?',
    url: 'https://medlineplus.gov/genetics/understanding/dtcgenetictesting/dtcresults/',
  },
  'genetics-dtc-pros-cons': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'What are the pros and cons of direct-to-consumer genetic testing?',
    url: 'https://medlineplus.gov/genetics/understanding/dtcgenetictesting/dtcrisksbenefits/',
  },
  'genetics-dtc-know': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'What should I know before proceeding with direct-to-consumer genetic testing?',
    url: 'https://medlineplus.gov/genetics/understanding/dtcgenetictesting/dtcknow/',
  },
  'genetics-mthfr': {
    publisher: 'MedlinePlus Genetics · U.S. National Library of Medicine',
    title: 'MTHFR gene',
    url: 'https://medlineplus.gov/genetics/gene/mthfr/',
  },
  'fda-dtc': {
    publisher: 'U.S. Food and Drug Administration',
    title: 'Direct-to-Consumer Tests',
    url: 'https://www.fda.gov/medical-devices/in-vitro-diagnostics/direct-consumer-tests',
  },
} as const

export type SourceId = keyof typeof SOURCES

export const supplementalSources: Partial<Record<string, SourceId[]>> = {
  'cortisol-dhea-s-timing-caveats': [
    'adrenal-timing',
    'adrenal-guidance',
    'dhes1',
    'dhea-half-life',
    'adrenal-fatigue',
  ],
}
