import type { ArticleBlock } from './types'

/**
 * Copy for /genetic-testing. content/site/genetic-testing.mdx carries the same
 * text for clinical review, and tests/genetics.test.ts keeps the two in step.
 * Evidence grades here are proposed until a clinical reviewer signs off.
 */

export const GENETIC_TESTING_PAGE = {
  title: 'Genetic testing reports',
  description:
    'What consumer genetic reports list, what they can miss, why uncertain variants and MTHFR need clinical context, and how to keep a genetic report beside hormone results.',
  lead: 'A consumer genetic report names genes and variants. It does not diagnose a condition, and it is not a substitute for a clinician who knows your history.',
  reviewNote:
    'Clinical review of this page is pending. The evidence grades are proposed. We do not sell, list or rank genetic tests.',
} as const

export const GENETIC_MODULES: ArticleBlock[] = [
  { type: 'h2', id: 'report-contents', text: 'What a consumer report usually includes' },
  {
    type: 'p',
    text: 'Consumer genetic tests are sold directly to the public. Depending on the company, a report may cover ancestry, family relationships, traits, wellness topics, carrier status, how the body may process some medicines, or the chance of developing certain conditions.',
    sources: ['genetics-dtc', 'genetics-dtc-results'],
  },
  {
    type: 'p',
    text: 'Health sections usually describe likelihood. They typically do not give a yes or no answer. The wording belongs to the company that wrote the report, and two companies can report different results for the same condition because they test different variants.',
    sources: ['genetics-dtc-results', 'fda-dtc'],
  },
  {
    type: 'grade',
    grade: 'B',
    claim: 'Consumer companies typically check selected variants in particular genes. They do not look for every variant in those genes.',
    sources: ['genetics-test-types'],
  },
  { type: 'h2', id: 'missed-variants', text: 'What a test can miss' },
  {
    type: 'p',
    text: 'A result can only describe the variants the laboratory looked for. If a report says that no variant was detected, find the section that lists which variants were tested. Other variants in the same gene may not have been checked.',
    sources: ['genetics-test-types', 'genetics-dtc-pros-cons'],
  },
  {
    type: 'p',
    text: 'Lifestyle, environment and other genes also contribute to many conditions. A consumer test looks only at the genetic part, and may check only a few of the variants involved.',
    sources: ['genetics-dtc-pros-cons'],
  },
  {
    type: 'grade',
    grade: 'A',
    claim: 'A negative or reduced-risk result does not rule out a condition.',
    sources: ['fda-dtc', 'genetics-results'],
  },
  { type: 'h2', id: 'clinical-context', text: 'Why a variant needs clinical context' },
  {
    type: 'p',
    text: 'Some reports list a variant of uncertain significance. That label means there is not enough evidence to say whether the change affects health. It cannot confirm or rule out a diagnosis.',
    sources: ['genetics-results'],
  },
  {
    type: 'p',
    text: 'Accuracy has more than one part. A laboratory can detect a variant correctly while the link between that variant and a condition remains weak. Laboratory certification under CLIA addresses the first question. It does not address whether a result is clinically meaningful.',
    sources: ['genetics-validity'],
  },
  {
    type: 'grade',
    grade: 'A',
    claim: 'Consumer genetic results typically need confirmation through testing ordered by a health care provider before they are used in medical decisions.',
    sources: ['genetics-dtc-know', 'genetics-dtc-pros-cons'],
  },
  { type: 'h2', id: 'mthfr', text: 'MTHFR as a worked example' },
  {
    type: 'p',
    text: 'MTHFR is a gene involved in processing folate. Reports often name a common variant, written as C677T or 677C>T, and say whether it appears on one or both copies of the gene. Having that variant is not a diagnosis. Other, rarer changes in the same gene can cause an inherited disorder, so the exact variant name matters.',
    sources: ['genetics-mthfr'],
  },
  {
    type: 'p',
    text: 'Researchers have studied common MTHFR variants in connection with many conditions. Some studies found associations and others did not. If a report or a product page connects MTHFR to a symptom, ask a clinician what evidence supports that connection for you.',
    sources: ['genetics-mthfr'],
  },
  {
    type: 'grade',
    grade: 'C',
    claim: 'Common MTHFR variants have been studied as risk factors for many conditions, with mixed results. Their role in most of those conditions remains unclear.',
    sources: ['genetics-mthfr'],
  },
  { type: 'h2', id: 'with-hormone-results', text: 'Reading a genetic report beside hormone results' },
  {
    type: 'p',
    text: 'The two reports answer different questions. A gene test looks for differences in DNA. A hormone test measures a sample collected at a particular time, so collection time, cycle day, medicines and the laboratory’s method can all matter. A DNA variant report does not show a current hormone level.',
    sources: ['genetics-overview', 'lab-results'],
  },
  {
    type: 'ol',
    items: [
      'Keep the reports separate. Write the laboratory, the collection date and the sample type on each one.',
      'On the hormone report, use the reference interval printed there and note when the sample was collected.',
      'On the genetic report, copy the exact gene and variant names, then find the section on methods and limitations.',
      'List your symptoms, medicines, supplements and family history beside both reports.',
      'Ask your clinician or a genetic counselor whether the variant changes how your hormone results should be read, and whether it needs confirming first.',
    ],
  },
  {
    type: 'grade',
    grade: 'C',
    claim: 'A variant on a consumer report should not be used on its own to explain a hormone result. This follows from the general limits of both tests. We do not cite a guideline that addresses the combination.',
    sources: ['genetics-dtc-know', 'lab-results'],
  },
  {
    type: 'callout',
    tone: 'caution',
    text: 'Do not start, stop or change a medicine or supplement because of either report without talking to your clinician.',
  },
]
