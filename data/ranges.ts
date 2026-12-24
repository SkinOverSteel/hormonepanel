import { z } from 'zod'
import { MARKERS } from './glossary'

export const markerSchema = z
  .strictObject({
    id: z.string().min(1),
    name: z.string().min(1),
    unit: z.string().min(1).nullable(),
    refLow: z.number().nullable(),
    refHigh: z.number().nullable(),
    optimalLow: z.number().optional(),
    optimalHigh: z.number().optional(),
    limit: z.enum(['<', '>']).optional(),
    source: z
      .strictObject({
        label: z.string().min(1),
        url: z.url({ protocol: /^https$/ }),
        population: z.string().min(1),
      })
      .nullable(),
  })
  .refine((m) => {
    const { refLow: low, refHigh: high } = m
    const noTarget = m.optimalLow === undefined && m.optimalHigh === undefined
    if (low === null && high === null) return noTarget && !m.source && !m.limit
    if (!m.source || !m.unit) return false
    if (m.limit) return noTarget && (m.limit === '<' ? low === null : high === null)
    return (
      low !== null &&
      high !== null &&
      low < high &&
      (noTarget ||
        (m.optimalLow !== undefined && m.optimalHigh !== undefined && m.optimalLow < m.optimalHigh))
    )
  }, 'Use a cited, ordered interval or an explicit one-sided limit')
export type Marker = z.infer<typeof markerSchema>

// Selected examples transcribed from the linked Labcorp test directory on
// 2026-12-16 and rechecked on 2026-12-24. The linked assay may differ from a
// seller's bundled test.
type Row =
  | [population: string, low: number, high: number]
  | [population: string, limit: '<' | '>', bound: number]
function example(path: string, unit: string, ...rows: Row[]) {
  return rows.map(([population, low, high]) => ({
    unit,
    refLow: low === '<' ? null : low === '>' ? high : low,
    refHigh: low === '>' ? null : high,
    limit: typeof low === 'string' ? low : undefined,
    source: {
      label: 'Labcorp ' + path.split('/')[0],
      url: 'https://www.labcorp.com/tests/' + path,
      population,
    },
  }))
}

const intervals: Record<string, ReturnType<typeof example>> = {
  'total-t': example(
    '004226/testosterone-total',
    'ng/dL',
    ['Male, 20–30 years', 264, 916],
    ['Female, 20–30 years', 13, 71],
  ),
  'free-t': example(
    '500726/testosterone-free-mass-spectrometry-equilibrium-dialysis-endocrine-sciences',
    'pg/mL',
    ['Adult male, equilibrium dialysis', 52, 280],
    ['Adult female, equilibrium dialysis', 1.1, 6.3],
  ),
  shbg: example(
    '082016/sex-hormone-binding-globulin',
    'nmol/L',
    ['Male, 20–49 years', 16.5, 55.9],
    ['Female, 20–49 years', 24.6, 122],
  ),
  albumin: example(
    '001081/albumin',
    'g/dL',
    ['Male, 31–50 years', 4.1, 5.1],
    ['Female, 31–50 years', 3.9, 4.9],
  ),
  estradiol: example(
    '004515/estradiol',
    'pg/mL',
    ['Adult male, Roche ECLIA', 7.6, 42.6],
    ['Adult female, follicular phase, Roche ECLIA', 12.5, 166],
    ['Adult female, luteal phase, Roche ECLIA', 43.8, 211],
  ),
  fsh: example(
    '004309/follicle-stimulating-hormone-fsh',
    'mIU/mL',
    ['Adult male', 1.5, 12.4],
    ['Adult female, follicular phase', 3.5, 12.5],
    ['Postmenopausal', 25.8, 134.8],
  ),
  lh: example(
    '004283/luteinizing-hormone-lh',
    'mIU/mL',
    ['Adult male', 1.7, 8.6],
    ['Adult female, follicular phase', 2.4, 12.6],
    ['Postmenopausal', 7.7, 58.5],
  ),
  prolactin: example(
    '004465/prolactin',
    'ng/mL',
    ['Male, 31–50 years', 3.9, 22.7],
    ['Female, 31–50 years', 4.8, 33.4],
  ),
  tsh: example('004259/thyroid-stimulating-hormone-tsh', 'μIU/mL', ['Over 10 years', 0.45, 4.5]),
  'free-t4': example('001974/thyroxine-t4-free-direct', 'ng/dL', ['Over 19 years, direct', 0.82, 1.77]),
  'free-t3': example('010389/triiodothyronine-t3-free', 'pg/mL', ['Over 19 years', 2, 4.4]),
  cortisol: example('004051/cortisol', 'μg/dL', ['Morning blood sample', 6.2, 19.4]),
  'dhea-s': example(
    '004020/dehydroepiandrosterone-dhea-sulfate',
    'μg/dL',
    ['Male, 25–34 years', 138.5, 475.2],
    ['Female, 25–34 years', 84.8, 378],
  ),
  progesterone: example(
    '004317/progesterone',
    'ng/mL',
    ['Female, follicular phase', 0.1, 0.9],
    ['Female, luteal phase', 1.8, 23.9],
  ),
  amh: example(
    '500183/anti-m-llerian-hormone-amh-endocrine-sciences',
    'ng/mL',
    ['Female, 26–30 years', 1.03, 11.1],
    ['Female, 31–35 years', 0.66, 8.75],
  ),
  psa: example('010322/prostate-specific-antigen-psa', 'ng/mL', [
    'Male, excludes post-treatment monitoring',
    0,
    4,
  ]),
  hba1c: example('001453/hemoglobin-hb-a1c', '%', ['HbA1c reference interval', 4.8, 5.6]),
  'fasting-glucose': example('001032/glucose', 'mg/dL', ['Fasting blood sample', 70, 99]),
  'fasting-insulin': example('004333/insulin', 'μIU/mL', ['Fasting blood sample', 2.6, 24.9]),
  triglycerides: example('001172/triglycerides', 'mg/dL', ['Normal category', '<', 150]),
  'hdl-c': example('001925/high-density-lipoprotein-cholesterol-hdl-c', 'mg/dL', [
    'HDL-C reference limit',
    '>',
    39,
  ]),
  'free-t-percent': example(
    '500726/testosterone-free-mass-spectrometry-equilibrium-dialysis-endocrine-sciences',
    '%',
    ['Adult male, equilibrium dialysis', 1.5, 3.2],
    ['Adult female, equilibrium dialysis', 0.8, 1.4],
  ),
  'tpo-ab': example('006676/thyroid-peroxidase-tpo-antibodies', 'IU/mL', ['Over 19 years', 0, 34]),
  'ohp-17': example(
    '005134/17-oh-progesterone-by-ionify-lc-ms-ms',
    'ng/dL',
    ['Male, 20–40 years, LC-MS/MS', 25, 212],
    ['Female, 20–40 years, LC-MS/MS', 16, 227],
  ),
  'total-cholesterol': example('001065/cholesterol-total', 'mg/dL', [
    'Adults over 19 years, acceptable category',
    '<',
    200,
  ]),
  apob: example('167015/apolipoprotein-b', 'mg/dL', ['Desirable category', '<', 90]),
  'homa-ir': [
    {
      unit: 'unitless',
      refLow: 0.39,
      refHigh: 2.86,
      limit: undefined,
      source: {
        label: 'Schrank et al. (2024)',
        population: 'Rio de Janeiro study, ages 20–60, insulin by ECLIA. Research example only.',
        url: 'https://doi.org/10.20945/2359-4292-2023-0483',
      },
    },
  ],
}

export const ranges = MARKERS.flatMap(({ id, name }) =>
  (intervals[id] ?? [{ unit: null, refLow: null, refHigh: null, source: null }]).map((row) =>
    markerSchema.parse({ id, name, ...row }),
  ),
)

export function getMarker(id: string) {
  const item = ranges.find((m) => m.id === id)
  if (!item) throw Error('Unknown marker ' + id)
  return item
}
export function displayRange(m: Marker) {
  if (!m.source) return '—'
  return m.limit ? m.limit + (m.refLow ?? m.refHigh) : m.refLow + '–' + m.refHigh
}

export const homaContext = {
  label: 'EPIRCE study on variation by age and sex',
  url: 'https://doi.org/10.1186/1472-6823-13-47',
}
