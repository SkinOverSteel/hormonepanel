// Freeze the production URL contract independently of both route generators.
const atlasRoutes = ['/markers', ...[
  'total-t', 'free-t', 'shbg', 'estradiol', 'dhea-s', 'tsh', 'free-t4', 'free-t3',
  'tpo-ab', 'tg-ab', 'fasting-insulin', 'hba1c', 'apob', 'fasting-glucose', 'homa-ir',
].map(id => '/markers/' + id)]
export const retained = [...atlasRoutes, '/understand', '/find', '/metabolic', '/genetic-testing', '/tools', '/tools/bioavailable-testosterone',
  '/tools/panel-completeness', '/tools/timing-prep', '/tools/results-worksheet', '/tools/metabolic-context']

export const shared = ['/', '/compare', '/methodology', ...[
  'labs-in-hand-no-context', 'is-a-full-panel-worth-it', 'mens-t-vs-broader-panel',
  'womens-cycle-perimenopause-panels', 'thyroid-and-hormones-together',
  'what-comprehensive-really-means', 'when-to-test-progesterone-amh-fsh-lh',
  'pcos-androgen-excess-evaluation', 'cortisol-dhea-s-timing-caveats',
  'trt-and-glp1-lab-follow-ups',
].map(slug => '/understand/' + slug)]
export const legacyRoutes = [...shared, ...retained]
