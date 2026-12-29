import { MARKERS } from './glossary'

type Profile = {
  id: string
  group: string
  overview: string
  collection: string
  related: string[]
  source: string
  publisher: string
}

const profiles: Profile[] = [
  {
    id: 'total-t', group: 'Sex hormones and binding proteins',
    overview: 'Total testosterone combines the free fraction with testosterone bound to proteins such as SHBG.',
    collection: 'For a morning blood test, keep the draw time with the result. A repeat measurement can differ even on another morning.',
    related: ['free-t', 'shbg'],
    source: 'https://medlineplus.gov/lab-tests/testosterone-levels-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'free-t', group: 'Sex hormones and binding proteins',
    overview: 'Free testosterone is the fraction circulating without a binding protein. A lab may measure it by equilibrium dialysis or calculate it from other results.',
    collection: 'Look for the method on the report. For a calculation, check for total testosterone, SHBG and albumin from the same draw.',
    related: ['total-t', 'shbg'],
    source: 'https://medlineplus.gov/lab-tests/testosterone-levels-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'shbg', group: 'Sex hormones and binding proteins',
    overview: 'This blood test measures a protein that carries sex hormones. Two people with the same total testosterone can have different free fractions.',
    collection: 'Document hormone medicines and supplements when discussing the sample. SHBG can help explain why total and free testosterone differ.',
    related: ['total-t', 'free-t'],
    source: 'https://medlineplus.gov/lab-tests/shbg-blood-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'estradiol', group: 'Sex hormones and binding proteins',
    overview: 'Estradiol is one of several estrogens. The label E2 distinguishes it from estrone and estriol.',
    collection: 'For blood testing, note cycle timing when relevant and check whether the seller specifies a sensitive assay.',
    related: ['shbg', 'total-t'],
    source: 'https://medlineplus.gov/lab-tests/estrogen-levels-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'dhea-s', group: 'Sex hormones and binding proteins',
    overview: 'This blood test measures the sulfated form of DHEA, produced mainly by the adrenal glands. Its concentration changes with age.',
    collection: 'Check the specimen and the S on the test name. Salivary DHEA and blood DHEA-S are different measurements.',
    related: ['total-t', 'shbg'],
    source: 'https://medlineplus.gov/lab-tests/dhea-sulfate-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'tsh', group: 'Thyroid',
    overview: 'TSH is a pituitary signal that prompts the thyroid to make hormones. A blood TSH result is often read alongside free T4.',
    collection: 'Record thyroid medicines and the time of the draw when comparing reports. Check the instructions for any other tests ordered together.',
    related: ['free-t4', 'free-t3'],
    source: 'https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'free-t4', group: 'Thyroid',
    overview: 'Free thyroxine is the portion of T4 circulating without carrier proteins. Total T4 includes the protein-bound fraction as well.',
    collection: 'Check that the blood report says free T4. Ask about medicines and supplements that could affect the measurement.',
    related: ['tsh', 'free-t3'],
    source: 'https://medlineplus.gov/lab-tests/thyroxine-t4-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'free-t3', group: 'Thyroid',
    overview: 'This blood test measures unbound triiodothyronine. A total T3 result also counts T3 carried on proteins.',
    collection: 'Check the exact test name before comparing two draws. Share your medication and supplement list with the ordering clinician.',
    related: ['tsh', 'free-t4'],
    source: 'https://medlineplus.gov/lab-tests/triiodothyronine-t3-tests/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'tpo-ab', group: 'Thyroid',
    overview: 'This blood test looks for antibodies against thyroid peroxidase, an enzyme involved in making thyroid hormones.',
    collection: 'Check whether the order names TPO antibodies specifically. A thyroid antibody panel can include several different targets.',
    related: ['tg-ab', 'tsh'],
    source: 'https://medlineplus.gov/lab-tests/thyroid-antibodies/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'tg-ab', group: 'Thyroid',
    overview: 'This blood test looks for antibodies against thyroglobulin, a thyroid protein. The abbreviation TgAb distinguishes this result from a thyroglobulin measurement.',
    collection: 'Look for a separate TgAb line on the report. A listing for TPO antibodies alone does not establish that TgAb was included.',
    related: ['tpo-ab', 'tsh'],
    source: 'https://medlineplus.gov/lab-tests/thyroid-antibodies/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'fasting-insulin', group: 'Metabolic markers',
    overview: 'This blood test measures circulating insulin after a fast. Paired glucose adds context and is the other input for a fasting HOMA-IR estimate.',
    collection: 'Confirm the fasting window with the lab and record when the last meal ended. For paired results, check that both samples come from the same draw.',
    related: ['fasting-glucose', 'homa-ir'],
    source: 'https://medlineplus.gov/lab-tests/insulin-in-blood/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'hba1c', group: 'Metabolic markers',
    overview: 'The A1c test measures the share of hemoglobin with glucose attached. It reflects roughly three months of blood sugar exposure.',
    collection: 'A1c itself does not require fasting. A glucose test ordered with it may have separate preparation instructions.',
    related: ['fasting-glucose', 'fasting-insulin'],
    source: 'https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'apob', group: 'Metabolic markers',
    overview: 'ApoB is a protein on particles including LDL. A lab can measure this protein in serum separately from the cholesterol those particles carry.',
    collection: 'Check for an ApoB concentration on the order. A lipid panel or an ApoB to ApoA1 ratio alone does not confirm that a separate concentration will be reported.',
    related: ['hba1c', 'fasting-glucose'],
    source: 'https://www.mayocliniclabs.com/test-catalog/overview/607593',
    publisher: 'Mayo Clinic Laboratories · Apolipoprotein A1 and B',
  },
  {
    id: 'fasting-glucose', group: 'Metabolic markers',
    overview: 'This blood test gives a single glucose concentration after fasting. It covers a much shorter period than an A1c result.',
    collection: 'Confirm the fasting instructions before collection. A random glucose result cannot stand in for the fasting input in HOMA-IR.',
    related: ['hba1c', 'homa-ir', 'fasting-insulin'],
    source: 'https://medlineplus.gov/lab-tests/blood-glucose-test/',
    publisher: 'MedlinePlus',
  },
  {
    id: 'homa-ir', group: 'Metabolic markers',
    overview: 'HOMA-IR estimates insulin resistance from fasting glucose and insulin. It is a calculation, so a panel may provide both inputs without reporting the index.',
    collection: 'Check that the samples were collected together after fasting and that the units match the calculation. Published reference intervals depend on the population and assay.',
    related: ['fasting-insulin', 'fasting-glucose'],
    source: 'https://pubmed.ncbi.nlm.nih.gov/39529982/',
    publisher: 'Schrank et al. · Fasting insulin and HOMA-IR reference intervals',
  },
]

export const atlas = profiles.map(profile => {
  const marker = profile.id === 'tg-ab'
    ? { name: 'Thyroglobulin Antibodies', short: 'TgAb' }
    : MARKERS.find(m => m.id === profile.id)
  if (!marker) throw Error('Missing marker ' + profile.id)
  return { ...profile, name: marker.name, short: marker.short }
})

export function atlasPath(id: string) {
  return atlas.some(m => m.id === id) ? '/markers/' + id : '/understand#marker-' + id
}
