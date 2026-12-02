import type { ConcernProfile } from './types'

// "Completeness" is opinionated and documented. For each common concern we say
// which markers are *core* (a panel aimed at this really should include them)
// and which are *supporting* (reasonable adds, context-dependent). The checker
// never claims a panel is good or bad — only what it covers vs. a sensible set.

export const CONCERNS: ConcernProfile[] = [
  {
    id: 'low-t-men',
    label: 'Low testosterone (men)',
    sex: 'male',
    description:
      'Fatigue, low libido, erectile issues, or a general "off" feeling in men — the classic reason a man orders a hormone panel.',
    coreMarkers: ['total-t', 'shbg', 'albumin', 'lh', 'fsh'],
    supportingMarkers: ['free-t', 'estradiol', 'prolactin', 'tsh', 'psa', 'hba1c'],
  },
  {
    id: 'androgen-excess-women',
    label: 'Androgen excess / PCOS (women)',
    sex: 'female',
    description:
      'Irregular cycles, acne, unwanted hair growth — evaluating higher-than-expected androgens in women.',
    coreMarkers: ['total-t', 'shbg', 'dhea-s', 'lh', 'fsh'],
    supportingMarkers: ['free-t', 'estradiol', 'prolactin', 'tsh', 'hba1c', 'progesterone'],
  },
  {
    id: 'perimenopause',
    label: 'Perimenopause / menopause (women)',
    sex: 'female',
    description:
      'For otherwise healthy people aged 45 or over with typical symptoms, NICE advises identifying perimenopause clinically. New hot flashes or night sweats together with menstrual cycle changes can be sufficient. There is no routine panel to score.',
    coreMarkers: [],
    supportingMarkers: [],
  },
  {
    id: 'fertility-women',
    label: 'Fertility planning (women)',
    sex: 'female',
    description: 'Assessing ovarian reserve and ovulation when planning or struggling to conceive.',
    coreMarkers: ['fsh', 'estradiol', 'lh'],
    supportingMarkers: ['amh', 'progesterone', 'prolactin', 'tsh'],
  },
  {
    id: 'thyroid-plus-hormones',
    label: 'Thyroid + hormones together',
    sex: 'any',
    description:
      'Fatigue and low-energy symptoms that could be thyroid, sex hormones, or both — screening across systems.',
    coreMarkers: ['tsh', 'total-t', 'shbg'],
    supportingMarkers: ['free-t4', 'estradiol', 'free-t', 'hba1c'],
  },
  {
    id: 'general-wellness',
    label: 'General hormone "wellness" check',
    sex: 'any',
    description:
      'No specific symptom — curiosity or a baseline. The case where a broad panel is most likely to over-test.',
    coreMarkers: ['total-t', 'shbg', 'tsh'],
    supportingMarkers: ['estradiol', 'free-t', 'hba1c', 'dhea-s'],
  },
  {
    id: 'metabolic-glp1',
    label: 'Metabolic baseline (the GLP-1 era)',
    sex: 'any',
    description:
      'Tracking metabolic health — often prompted by interest in GLP-1 medications. This is educational context, not a readiness test or a prescription: whether a medication is right for you is a clinician decision.',
    coreMarkers: ['fasting-glucose', 'hba1c', 'triglycerides', 'hdl-c'],
    supportingMarkers: ['fasting-insulin', 'homa-ir', 'shbg', 'total-t'],
  },
]

export const CONCERNS_BY_ID: Record<string, ConcernProfile> = Object.fromEntries(
  CONCERNS.map((c) => [c.id, c]),
)
