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
    updated: '2025-11-01',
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
      { type: 'h2', text: 'First: the reference range is not a goal' },
      {
        type: 'p',
        text: 'The range printed next to each result usually represents the middle 95% of some reference population — often not people your age, and not a definition of "healthy." Being inside it is not a gold star, and being slightly outside it is not automatically a disease. Trends and symptoms matter more than a single value brushing a boundary.',
      },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'Clinical hormone diagnoses depend on symptoms plus confirmed, appropriately timed labs — not a lone out-of-range flag.',
      },
      { type: 'h2', text: 'Second: one draw is a snapshot, not the truth' },
      {
        type: 'p',
        text: 'Testosterone is highest in the morning and varies day to day; LH and FSH pulse; cortisol follows a steep daily rhythm; many female markers only mean something at a specific point in the cycle. If your result was collected at the wrong time, it may be more noise than signal.',
      },
      { type: 'h3', text: 'A sensible reading order' },
      {
        type: 'ol',
        items: [
          'Note the collection time and whether you fasted. Morning and fasting is standard for testosterone.',
          'Look at testosterone together with SHBG, not alone — SHBG changes what the total number means.',
          'Check TSH to rule thyroid in or out, since it mimics hormone symptoms.',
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
    updated: '2025-11-01',
    relatedMarkers: ['free-t3', 'cortisol', 'amh', 'dhea-s'],
    body: [
      {
        type: 'p',
        text: 'More markers feel safer. In practice, testing hormones with no specific question is one of the easiest ways to generate confusing, borderline, and incidental results that lead nowhere — or lead to more tests.',
      },
      { type: 'h2', text: 'The case for a broad panel' },
      {
        type: 'ul',
        items: [
          'You have real, persistent symptoms and want fewer repeat draws.',
          'A targeted panel already came back ambiguous and a clinician wants more context.',
          'You are mapping a known condition over time with guidance.',
        ],
      },
      { type: 'h2', text: 'The case against (most of the time)' },
      {
        type: 'ul',
        items: [
          'No symptoms, just curiosity — the base rate of findings that change anything is low.',
          'The panel pads the marker count with low-yield tests (random cortisol, free T3, untimed progesterone) to look comprehensive.',
          'Every added marker is another chance at a borderline flag that costs you worry and money to chase.',
        ],
      },
      {
        type: 'grade',
        grade: 'C',
        claim:
          'Broad consumer "wellness" hormone panels improve outcomes in asymptomatic people. Evidence is weak; the main documented effect is more downstream testing.',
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
    title: "Men's testosterone panel vs. a broader hormone panel",
    entryPoint: 'Men’s testosterone panel vs. broader hormone panel',
    summary:
      'What a focused testosterone workup should contain, and when it is worth widening to LH/FSH, prolactin, estradiol, and thyroid.',
    grade: 'A',
    readMinutes: 6,
    updated: '2025-11-01',
    relatedMarkers: ['total-t', 'shbg', 'albumin', 'lh', 'fsh', 'estradiol', 'prolactin'],
    body: [
      {
        type: 'p',
        text: 'If the question is "is my testosterone low and why," a surprising number of cheap "testosterone tests" cannot answer it, because they measure total testosterone alone.',
      },
      { type: 'h2', text: 'A defensible men’s testosterone panel' },
      {
        type: 'ul',
        items: [
          'Total testosterone — morning, fasting, confirmed on a second day if low.',
          'SHBG and albumin — so free/bioavailable testosterone can be calculated accurately.',
          'LH and FSH — to tell a testicular cause from a pituitary/brain cause.',
        ],
      },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'Confirming low testosterone requires a repeat morning draw, and SHBG helps interpret borderline totals.',
      },
      { type: 'h2', text: 'When to widen the panel' },
      {
        type: 'ul',
        items: [
          'Prolactin if libido is low or totals are unexpectedly low (a pituitary cause).',
          'Sensitive estradiol if on or considering testosterone therapy.',
          'TSH if fatigue or mood symptoms could be thyroid.',
          'A PSA baseline is a safety/shared-decision item, not a hormone question.',
        ],
      },
      {
        type: 'callout',
        tone: 'caution',
        text: 'Beware the "direct free testosterone" (analog) assay — it is cheap and unreliable. Prefer calculated free T (needs SHBG + albumin) or equilibrium dialysis.',
      },
    ],
  },
  {
    slug: 'womens-cycle-perimenopause-panels',
    title: "Women's, cycle, and perimenopause panels",
    entryPoint: 'Women’s / cycle / perimenopause panels',
    summary:
      'Why timing dominates female hormone testing, what FSH/estradiol can and cannot tell you about menopause, and where AMH is oversold.',
    grade: 'B',
    readMinutes: 7,
    updated: '2025-11-01',
    relatedMarkers: ['fsh', 'lh', 'estradiol', 'progesterone', 'amh', 'tsh'],
    body: [
      {
        type: 'callout',
        tone: 'key',
        text: 'For most female hormone markers, when you draw the blood matters as much as the result. An untimed panel can be nearly uninterpretable.',
      },
      {
        type: 'p',
        text: 'Across a menstrual cycle, estrogen, LH, FSH, and progesterone move dramatically. A kit that ignores timing — or that you take on a convenient day — can produce numbers that look abnormal but only reflect the calendar.',
      },
      { type: 'h2', text: 'Perimenopause and menopause' },
      {
        type: 'p',
        text: 'Menopause is primarily a clinical diagnosis based on symptoms and cycle history. FSH and estradiol can support the picture, but a single FSH in perimenopause bounces around and often will not give a clean answer.',
      },
      {
        type: 'grade',
        grade: 'B',
        claim:
          'FSH/estradiol support a menopause assessment but do not replace the clinical history, especially during perimenopause when values fluctuate.',
      },
      { type: 'h2', text: 'AMH: useful, but not an "egg timer"' },
      {
        type: 'grade',
        grade: 'C',
        claim:
          'AMH predicts the timing of menopause or your personal fertility. It estimates ovarian reserve (quantity), not whether or when you can conceive.',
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
    updated: '2025-11-01',
    relatedMarkers: ['tsh', 'free-t4', 'free-t3'],
    body: [
      {
        type: 'p',
        text: 'Fatigue, low libido, weight change, and mood shifts are exactly where thyroid and sex-hormone symptoms overlap. Screening the thyroid alongside a hormone panel is reasonable — but how you do it matters for cost.',
      },
      { type: 'h2', text: 'TSH does most of the work' },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'For screening, a normal TSH makes meaningful thyroid disease unlikely; routinely adding free T4/T3 up front rarely changes the result.',
      },
      {
        type: 'ul',
        items: [
          'Start with TSH.',
          'Add free T4 if TSH is abnormal or there is a specific reason.',
          'Free T3 is largely a low-yield add-on for screening, despite heavy marketing.',
        ],
      },
      {
        type: 'callout',
        tone: 'caution',
        text: 'Panels that lead with free T3 and "reverse T3" are usually selling a story, not a screen. Normal TSH already answers the common question.',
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
    updated: '2025-11-01',
    body: [
      {
        type: 'p',
        text: 'Two panels both called "comprehensive" can share almost no markers, use different testosterone assays, and differ threefold in price. The label is a sales word, not a standard.',
      },
      {
        type: 'grade',
        grade: 'A',
        claim:
          'There is no standardized, clinically agreed definition of a "full" or "comprehensive" hormone panel. Contents are set by each seller.',
      },
      { type: 'h2', text: 'How to translate the marketing' },
      {
        type: 'ul',
        items: [
          '"Comprehensive" → count the markers yourself against your actual concern.',
          '"Advanced" → often means more low-yield add-ons, not better assays.',
          '"Doctor-reviewed" → a template review, usually not a relationship or a plan.',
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
]

export const ARTICLES_BY_SLUG: Record<string, Article> = Object.fromEntries(
  ARTICLES.map((a) => [a.slug, a]),
)
