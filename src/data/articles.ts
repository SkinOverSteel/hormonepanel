import type { Article } from './types'

export const ARTICLES: Article[] = [
  {
    slug: 'labs-in-hand-no-context',
    title: 'You have lab results and no idea what they mean',
    entryPoint: 'Labs in hand, no context',
    summary:
      'A calm, order-of-operations way to read a hormone report without spiraling — what to look at first, what the ranges do and don’t tell you, and what to bring to a clinician.',
    grade: 'A',
    readMinutes: 7,
    updated: '2026-11-23',
    relatedMarkers: ['total-t', 'shbg', 'free-t', 'tsh', 'estradiol'],
    body: [
      {
        type: 'callout',
        tone: 'key',
        text: 'This page helps you understand your results. It does not diagnose anything, and normal-looking numbers do not rule out a real problem. Use it to prepare for a conversation with a clinician.',
      },
      {
        type: 'p',
        text: 'A hormone panel can look like a wall of numbers with scary red flags. Most of the panic comes from two misunderstandings: what a "reference range" actually is, and how much a single draw can swing. Start here.',
      },
      { type: 'h2', id: 'reference-ranges', text: 'First: the reference range is not a goal' },
      {
        type: 'p',
        text: 'Use the reference range printed on your own report. Labs can use different methods and ranges. Healthy people can have results outside the range, and a result inside it can still need follow-up if you have symptoms.',
        sources: ['lab-results'],
      },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'A lab value is one part of the clinical picture. For example, diagnosing testosterone deficiency in men requires compatible symptoms or signs and consistently low testosterone.',
        sources: ['lab-results', 'testosterone-guideline'],
      },
      { type: 'h2', id: 'collection-timing', text: 'Second: one draw is a snapshot, not the truth' },
      {
        type: 'p',
        text: 'Testosterone is highest in the morning and varies day to day; LH and FSH pulse; cortisol follows a steep daily rhythm; many female markers only mean something at a specific point in the cycle. If your result was collected at the wrong time, it may be more noise than signal.',
      },
      { type: 'h3', id: 'reading-order', text: 'A sensible reading order' },
      {
        type: 'ol',
        items: [
          'Note the collection time and whether you fasted. Morning and fasting is standard for testosterone.',
          'Look at testosterone together with SHBG, not alone — SHBG changes what the total number means.',
          'Ask whether thyroid testing makes sense if your symptoms overlap.',
          'Treat anything borderline as "repeat and confirm," not "diagnose."',
          'Write down your actual symptoms next to the numbers. That pairing is what a clinician needs.',
        ],
      },
      {
        type: 'callout',
        tone: 'caution',
        text: 'Red/high/low flags from consumer labs are generated automatically against a generic range. They are a prompt to ask a question, not an answer.',
      },
      {
        type: 'p',
        text: 'When you are ready, the Results Interpretation Worksheet turns your numbers into a one-page summary you can hand to a clinician — symptoms, timing, and the few values worth discussing.',
      },
    ],
  },
  {
    slug: 'is-a-full-panel-worth-it',
    title: 'Is a full hormone panel actually worth it?',
    entryPoint: 'Considering a full panel — is it worth it?',
    summary:
      'Broad "comprehensive" panels sound responsible and often are not. When more markers help, when they just add cost and false alarms, and how to decide.',
    grade: 'B',
    readMinutes: 6,
    updated: '2026-11-23',
    relatedMarkers: ['free-t3', 'cortisol', 'amh', 'dhea-s'],
    body: [
      {
        type: 'p',
        text: 'More markers feel safer. In practice, testing hormones with no specific question is one of the easiest ways to generate confusing, borderline, and incidental results that lead nowhere — or lead to more tests.',
      },
      { type: 'h2', id: 'when-a-broad-panel-may-help', text: 'The case for a broad panel' },
      {
        type: 'ul',
        items: [
          'You have real, persistent symptoms and want fewer repeat draws.',
          'A targeted panel already came back ambiguous and a clinician wants more context.',
          'You are mapping a known condition over time with guidance.',
        ],
      },
      { type: 'h2', id: 'when-a-targeted-test-makes-sense', text: 'The case against (most of the time)' },
      {
        type: 'ul',
        items: [
          'If you feel well, ask what a result would change before paying for a broad panel.',
          'Extra markers may add cost when they do not address the question or require a specific collection time.',
          'Every added marker is another chance at a borderline flag that costs you worry and money to chase.',
        ],
      },
      {
        type: 'grade',
        grade: 'C',
        claim:
          'The value of testing depends on the clinical question. For example, the USPSTF found insufficient evidence to judge the benefits and harms of thyroid screening in nonpregnant adults without symptoms. This recommendation addresses thyroid screening specifically.',
        sources: ['thyroid-screening'],
      },
      {
        type: 'callout',
        tone: 'note',
        text: 'A good test to apply: "If this marker comes back abnormal, do I already know what I would do about it?" If not, it is probably not worth ordering yet.',
      },
      {
        type: 'p',
        text: 'The Panel Completeness Checker flips the usual sales logic: instead of "more is better," it shows which markers actually fit your concern and flags padding.',
      },
    ],
  },
  {
    slug: 'mens-t-vs-broader-panel',
    title: "Evaluating low testosterone in men",
    entryPoint: 'Low testosterone',
    summary:
      'What a focused testosterone workup should contain, and when it is worth widening to LH/FSH, prolactin, estradiol, and thyroid.',
    grade: 'A',
    readMinutes: 6,
    updated: '2026-11-23',
    relatedMarkers: ['total-t', 'shbg', 'albumin', 'lh', 'fsh', 'estradiol', 'prolactin'],
    body: [
      {
        type: 'p',
        text: 'This guide covers evaluation for suspected testosterone deficiency in adult men. People using prescribed hormones may have different monitoring goals. Discuss timing and interpretation with the clinician managing your treatment.',
      },
      { type: 'h2', id: 'initial-testosterone-workup', text: 'A defensible men’s testosterone panel' },
      {
        type: 'ul',
        items: [
          'Total testosterone — morning, fasting, confirmed on a second day if low.',
          'SHBG and albumin when a calculated free testosterone result would help interpret total testosterone.',
          'LH and FSH after low testosterone is confirmed, to help distinguish testicular from pituitary or hypothalamic causes.',
        ],
      },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'The Endocrine Society recommends repeating a low morning fasting total testosterone result. Free testosterone can help when total testosterone is near the lower limit or a condition alters SHBG.',
        sources: ['testosterone-guideline'],
      },
      { type: 'h2', id: 'when-to-add-tests', text: 'When to widen the panel' },
      {
        type: 'ul',
        items: [
          'Prolactin may help when results suggest a pituitary or hypothalamic cause.',
          'TSH if fatigue or mood symptoms could be thyroid.',
          'A PSA baseline is a safety/shared-decision item, not a hormone question.',
        ],
      },
      {
        type: 'callout',
        tone: 'caution',
        text: 'For free testosterone, the Endocrine Society recommends equilibrium dialysis or a validated calculation using total testosterone, SHBG and albumin. The guideline advises against direct analog immunoassays.',
        sources: ['testosterone-guideline'],
      },
    ],
  },
  {
    slug: 'womens-cycle-perimenopause-panels',
    title: "Cycle, perimenopause and menopause testing",
    entryPoint: 'Cycle changes or perimenopause',
    summary:
      'How cycle stage affects testing, when labs can help assess menopause, and what AMH can tell you.',
    grade: 'B',
    readMinutes: 7,
    updated: '2026-11-23',
    relatedMarkers: ['fsh', 'lh', 'estradiol', 'progesterone', 'amh', 'tsh'],
    body: [
      {
        type: 'callout',
        tone: 'key',
        text: 'If you have menstrual cycles, tell your clinician which cycle day the sample was taken and whether you use hormonal contraception or hormone therapy. These details can affect how results are interpreted.',
      },
      {
        type: 'p',
        text: 'Across a menstrual cycle, estrogen, LH, FSH, and progesterone move dramatically. Use the timing instructions for the specific test and question.',
      },
      { type: 'h2', id: 'perimenopause-and-menopause', text: 'Perimenopause and menopause' },
      {
        type: 'p',
        text: 'NICE recommends identifying perimenopause or menopause without lab tests in otherwise healthy people aged 45 or older with typical symptoms. It recommends considering FSH for people aged 40 to 45 with symptoms and cycle changes, or when menopause is suspected before age 40.',
        sources: ['menopause-guideline'],
      },
      {
        type: 'grade',
        grade: 'B',
        claim:
          'For people aged 45 or older with typical menopause symptoms, symptoms and cycle history usually guide identification without hormone tests.',
        sources: ['menopause-guideline'],
      },
      { type: 'h2', id: 'amh-and-ovarian-reserve', text: 'AMH: useful, but not an "egg timer"' },
      {
        type: 'grade',
        grade: 'C',
        claim:
          'AMH can help estimate ovarian reserve and response to ovarian stimulation. It is a poor predictor of unassisted pregnancy and should not be used as a general fertility test.',
        sources: ['ovarian-reserve'],
      },
      {
        type: 'callout',
        tone: 'note',
        text: 'If a panel markets AMH as a way to know "how much time you have," that is a marketing claim running ahead of the evidence.',
      },
    ],
  },
  {
    slug: 'thyroid-and-hormones-together',
    title: 'Testing thyroid and hormones together',
    entryPoint: 'Thyroid + hormones together',
    summary:
      'Thyroid problems masquerade as hormone problems. How to screen sensibly without paying for low-yield thyroid add-ons.',
    grade: 'A',
    readMinutes: 5,
    updated: '2026-11-23',
    relatedMarkers: ['tsh', 'free-t4', 'free-t3'],
    body: [
      {
        type: 'p',
        text: 'Fatigue, low libido, weight change, and mood shifts are exactly where thyroid and sex-hormone symptoms overlap. Screening the thyroid alongside a hormone panel is reasonable — but how you do it matters for cost.',
      },
      { type: 'h2', id: 'when-to-start-with-tsh', text: 'TSH does most of the work' },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'When thyroid dysfunction is suspected in an adult and there is no suspicion of a pituitary cause, NICE recommends starting with TSH. If a pituitary cause is suspected, measure both TSH and free T4.',
        sources: ['thyroid-guideline'],
      },
      {
        type: 'ul',
        items: [
          'Start with TSH.',
          'If TSH is high, add free T4. If TSH is low, add free T4 and free T3.',
          'Ask whether there is a specific reason to measure free T3 upfront.',
        ],
      },
      {
        type: 'callout',
        tone: 'caution',
        text: 'A normal TSH alone does not rule out a pituitary cause. Mention any known pituitary condition when discussing which thyroid tests to order.',
      },
    ],
  },
  {
    slug: 'what-comprehensive-really-means',
    title: 'What "comprehensive" actually means (it isn’t standardized)',
    entryPoint: 'What ‘comprehensive’ actually means',
    summary:
      'There is no clinical definition of a "full" or "comprehensive" hormone panel. The word is marketing. Here is how to read it.',
    grade: 'A',
    readMinutes: 5,
    updated: '2026-11-23',
    body: [
      {
        type: 'p',
        text: 'Labcorp’s Comprehensive Testosterone Test measures total testosterone, SHBG and albumin and calculates free testosterone. Marek’s Total Health Panel uses the same “comprehensive” label for a wider set of tests. The names alone tell you little about what you get.',
        sources: ['labcorp-panel', 'marek-panel'],
      },
      {
        type: 'grade',
        grade: 'A',
        sources: ['labcorp-panel', 'marek-panel'],
        claim:
          'Sellers can use “comprehensive” for panels that cover very different sets of markers. Compare the published contents before ordering.',
      },
      { type: 'h2', id: 'how-to-read-a-panel-listing', text: 'How to translate the marketing' },
      {
        type: 'ul',
        items: [
          '"Comprehensive" → count the markers yourself against your actual concern.',
          '"Advanced" → often means more low-yield add-ons, not better assays.',
          '"Doctor-reviewed" → ask whether the service includes interpretation, follow-up, or both.',
          '"Optimization" → a values framework that may not match clinical targets.',
        ],
      },
      {
        type: 'callout',
        tone: 'key',
        text: 'The right question is never "is this comprehensive?" It is "does this include the specific markers my concern needs, measured with the right method, at a fair price?"',
      },
    ],
  },
  {
    slug: 'when-to-test-progesterone-amh-fsh-lh',
    title: 'When to test progesterone, AMH, FSH, and LH',
    entryPoint: 'Cycle timing & fertility markers',
    summary:
      'Why a "low" progesterone or "high" FSH is often just a timing error — when each marker is actually meaningful across the menstrual cycle, and when AMH is cycle-independent.',
    grade: 'A',
    readMinutes: 6,
    updated: '2026-11-24',
    relatedMarkers: ['progesterone', 'amh', 'fsh', 'lh', 'estradiol'],
    body: [
      {
        type: 'callout',
        tone: 'key',
        text: 'Cycle-dependent hormones cannot be interpreted without the date of your last menstrual period (and ideally ovulation timing). A single random draw often creates false alarms.',
      },
      { type: 'h2', id: 'progesterone-luteal', text: 'Progesterone: mid-luteal phase (~7 days after ovulation)' },
      {
        type: 'p',
        text: 'Progesterone stays low during the follicular phase and rises sharply only after ovulation. Testing on day 3 or during an anovulatory cycle will read low by definition.',
      },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'A mid-luteal serum progesterone (typically ~7 days before your expected next period, or ~7 days after a positive LH surge) confirms whether ovulation occurred.',
      },
      { type: 'h2', id: 'fsh-lh-day3', text: 'FSH and LH: early follicular phase (cycle days 2–4)' },
      {
        type: 'p',
        text: 'Baseline FSH and LH are normally evaluated on cycle days 2–4 alongside estradiol. Estradiol suppresses FSH, so an elevated estradiol can mask a rising FSH if they are not read together.',
        sources: ['menopause-guideline'],
      },
      { type: 'h2', id: 'amh-timing', text: 'AMH: relatively stable across the cycle' },
      {
        type: 'grade',
        grade: 'B',
        claim:
          'AMH reflects ovarian reserve (egg quantity, not egg quality) and varies far less across the menstrual cycle than FSH, though hormonal contraception can temporarily suppress it.',
        sources: ['ovarian-reserve'],
      },
      {
        type: 'grade',
        grade: 'D',
        claim:
          'Using AMH alone to predict natural fertility or exact age of menopause in someone not undergoing fertility treatment is not supported by guidelines.',
        sources: ['ovarian-reserve'],
      },
    ],
  },
  {
    slug: 'pcos-androgen-excess-evaluation',
    title: 'PCOS and androgen excess: what tests matter',
    entryPoint: 'Irregular cycles, acne, or unwanted hair growth',
    summary:
      'What a focused androgen-excess workup actually includes — total and free testosterone, SHBG, DHEA-S, and ruling out thyroid or prolactin mimics — versus commonly over-ordered add-ons.',
    grade: 'B',
    readMinutes: 6,
    updated: '2026-11-24',
    relatedMarkers: ['total-t', 'free-t', 'shbg', 'dhea-s', 'tsh', 'prolactin'],
    body: [
      {
        type: 'callout',
        tone: 'key',
        text: 'PCOS is a clinical diagnosis of exclusion. Labs confirm biochemical hyperandrogenism and rule out look-alikes, rather than diagnosing PCOS on their own.',
      },
      { type: 'h2', id: 'core-androgens', text: 'Core androgen markers: total T, SHBG, and calculated free T' },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'Total testosterone paired with SHBG (or calculated/equilibrium-dialysis free testosterone) is more informative than total testosterone alone, because low SHBG can raise free testosterone even when total T looks normal.',
      },
      {
        type: 'p',
        text: 'Direct/analog free testosterone immunoassays are unreliable at female concentrations. Prefer panels that calculate free T from total T + SHBG + albumin, or use LC-MS/MS.',
      },
      { type: 'h2', id: 'rule-out-mimics', text: 'Ruling out mimics: TSH, prolactin, and DHEA-S' },
      {
        type: 'p',
        text: 'Thyroid dysfunction and elevated prolactin can both cause irregular or absent cycles. DHEA-S helps distinguish adrenal androgen excess from ovarian sources.',
        sources: ['thyroid-guideline'],
      },
      { type: 'h2', id: 'over-ordered', text: 'What is commonly over-ordered' },
      {
        type: 'grade',
        grade: 'C',
        claim:
          'Broad "hormone wellness" panels that bundle salivary cortisol, reverse T3, or unvalidated urinary metabolites add cost without improving PCOS evaluation.',
      },
    ],
  },
  {
    slug: 'cortisol-dhea-s-timing-caveats',
    title: 'Morning cortisol and DHEA-S: timing and caveats',
    entryPoint: 'Fatigue, stress, or "adrenal" symptoms',
    summary:
      'Cortisol follows a steep daily curve, so a single afternoon draw is mostly noise. When morning serum cortisol and DHEA-S are useful, and why "adrenal fatigue" panels oversell.',
    grade: 'B',
    readMinutes: 5,
    updated: '2026-11-24',
    relatedMarkers: ['cortisol', 'dhea-s', 'tsh'],
    body: [
      {
        type: 'callout',
        tone: 'caution',
        text: 'A single random cortisol value without a documented collection time is almost impossible to interpret.',
      },
      { type: 'h2', id: 'diurnal-curve', text: 'Why 8 AM matters for cortisol' },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'Serum cortisol peaks shortly after waking (typically drawn between 7:00 and 9:00 AM) and falls throughout the day. Morning draws are the standard screen for true adrenal insufficiency.',
      },
      {
        type: 'p',
        text: 'Poor sleep, acute stress, caffeine, and oral estrogens (which raise cortisol-binding globulin) can all shift a single morning result.',
      },
      { type: 'h2', id: 'dhea-s-stability', text: 'DHEA-S is steadier, but context-dependent' },
      {
        type: 'p',
        text: 'Unlike cortisol, DHEA-S has a long half-life and minimal diurnal variation, declining naturally with age. It is mainly useful alongside other markers when evaluating adrenal androgen excess or insufficiency.',
      },
      { type: 'h2', id: 'adrenal-fatigue-marketing', text: 'Saliva curves and "adrenal fatigue" marketing' },
      {
        type: 'grade',
        grade: 'D',
        claim:
          'Multi-point salivary cortisol "adrenal fatigue" kits are widely marketed for everyday tiredness, but clinical endocrinology guidelines do not recognize adrenal fatigue as a valid diagnosis.',
      },
    ],
  },
  {
    slug: 'trt-and-glp1-lab-follow-ups',
    title: 'TRT and GLP-1 follow-ups: baseline vs. monitoring labs',
    entryPoint: 'Starting or adjusting therapy',
    summary:
      'Practical checklists of what clinicians commonly review before starting TRT or a GLP-1 — and which follow-up labs actually track safety and response without over-testing.',
    grade: 'A',
    readMinutes: 6,
    updated: '2026-11-24',
    relatedMarkers: ['total-t', 'free-t', 'shbg', 'estradiol', 'tsh'],
    body: [
      {
        type: 'callout',
        tone: 'key',
        text: 'Monitoring labs depend on your prescription, dose, and medical history. Use this as a conversation checklist with your prescribing clinician.',
      },
      { type: 'h2', id: 'trt-baseline-followup', text: 'Testosterone therapy (TRT): baseline vs. follow-up' },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'Before starting TRT, guidelines recommend confirming two separate morning total testosterone draws plus baseline hematocrit/hemoglobin and PSA (age-appropriate), then rechecking testosterone and hematocrit 3–6 months after initiation or dose changes.',
        sources: ['testosterone-guideline'],
      },
      {
        type: 'p',
        text: 'Estradiol (ideally sensitive LC-MS/MS in men) and SHBG are often checked if symptoms or dose adjustments warrant it, rather than every few weeks.',
      },
      { type: 'h2', id: 'glp1-baseline-followup', text: 'GLP-1 medications: metabolic baseline vs. follow-up' },
      {
        type: 'grade',
        grade: 'B',
        claim:
          'For GLP-1 therapy, clinicians commonly track HbA1c, fasting glucose/insulin, lipids, and a comprehensive metabolic panel (kidney and liver function) at baseline and periodically as weight or dose changes.',
      },
      {
        type: 'p',
        text: 'Rapid weight loss can also shift SHBG upward and alter thyroid medication requirements, so rechecking TSH if you take levothyroxine is a common clinical step.',
      },
    ],
  },
]

export const ARTICLES_BY_SLUG: Record<string, Article> = Object.fromEntries(
  ARTICLES.map((a) => [a.slug, a]),
)
