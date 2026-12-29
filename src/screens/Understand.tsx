import { Link } from 'react-router-dom'
import { Page, PageHeader, Card } from '../components/ui'
import { BiomarkerShowcaseCard } from '../components/BiomarkerShowcaseCard'
import { GradeBadge } from '../components/GradeBadge'
import { MedicalDisclaimer } from '../components/Disclosure'
import { ARTICLES_BY_SLUG } from '../data/articles'
import { GENETIC_MODULES } from '../data/genetics'
import { atlas, atlasPath } from '../../data/atlas'
import { MARKERS } from '../data/markers'
import { useSeo } from '../lib/seo'

const GROUP_LABELS: Record<string, string> = {
  androgens: 'Androgens',
  estrogens: 'Estrogens & reproductive markers',
  pituitary: 'Pituitary signals',
  thyroid: 'Thyroid',
  adrenal: 'Adrenal',
  binding: 'Binding proteins',
  metabolic: 'Metabolic / safety',
}

const GUIDE_PATHS = [
  {
    id: 'read-results',
    title: 'Make sense of results',
    slugs: ['labs-in-hand-no-context'],
  },
  {
    id: 'testing-questions',
    title: 'Explore a testing question',
    slugs: [
      'mens-t-vs-broader-panel',
      'womens-cycle-perimenopause-panels',
      'thyroid-and-hormones-together',
      'when-to-test-progesterone-amh-fsh-lh',
      'pcos-androgen-excess-evaluation',
      'cortisol-dhea-s-timing-caveats',
      'trt-and-glp1-lab-follow-ups',
    ],
  },
  {
    id: 'choose-a-panel',
    title: 'Decide what to pay for',
    slugs: ['is-a-full-panel-worth-it', 'what-comprehensive-really-means'],
  },
]

export function Understand() {
  const groups = Array.from(new Set(MARKERS.map((m) => m.group)))
  useSeo({
    title: 'Understand hormone panels',
    description:
      'Source-linked guides to reading hormone results, choosing what to test, and looking up individual markers. Start with your question or situation.',
    path: '/understand',
  })
  return (
    <Page>
      <PageHeader
        eyebrow="Understand"
        title="Understand hormone tests"
        lead="Start with your question. Find a guide to reading your results, exploring a specific concern, or deciding what to pay for."
      />

      <nav aria-label="Guide topics" className="mb-8 flex flex-wrap gap-2">
        {GUIDE_PATHS.map(({ id, title }) => (
          <a key={title} href={`#${id}`} className="inline-flex min-h-10 items-center rounded-md border border-line px-3 text-sm font-medium text-brand-dark hover:bg-brand-wash">
            {title}
          </a>
        ))}
        <a href="#marker-reference" className="inline-flex min-h-10 items-center rounded-md border border-line px-3 text-sm font-medium text-brand-dark hover:bg-brand-wash">
          Look up a marker
        </a>
      </nav>

      <p className="mb-10 max-w-reading text-sm text-ink-soft">
        Age, cycle stage, medications and hormone therapy can change how results are interpreted.
        Use the topics that apply to your situation.
      </p>

      <section aria-labelledby="reading-examples" className="mb-12">
        <h2 id="reading-examples" className="mb-4 text-2xl font-semibold text-ink">Read a sample report</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <Card as="article">
            <h3 className="text-xl font-semibold text-ink">Hormone reference intervals</h3>
            <p className="mb-4 mt-2 text-sm text-ink-soft">The same example result can read differently against two intervals. Use the interval on your own lab report.</p>
            <BiomarkerShowcaseCard
              motif="rhythm" example="estradiol" wide
              artwork={{ slot: 'hormone-reference-intervals', height: 675 }}
              sizes="(min-width: 72rem) 504px, (min-width: 48rem) 44vw, calc(100vw - 4.5rem)"
            />
            <a href="#marker-reference" className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand-dark underline underline-offset-4">
              Browse hormone markers
            </a>
          </Card>
          <Card as="article">
            <h3 className="text-xl font-semibold text-ink">Genetic test reports</h3>
            <p className="mb-4 mt-2 text-sm text-ink-soft">A report may name a gene and a specific variant. The example shows why the clinical context matters.</p>
            <BiomarkerShowcaseCard
              motif="dna" example="mthfr" wide
              artwork={{ slot: 'genetic-report-reading', height: 675 }}
              sizes="(min-width: 72rem) 504px, (min-width: 48rem) 44vw, calc(100vw - 4.5rem)"
            />
            <Link to="/genetic-testing" className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand-dark underline underline-offset-4">
              Read the genetic report guide
            </Link>
            <ul className="mt-2 text-sm">
              {GENETIC_MODULES.map((block) => block.type === 'h2' && (
                <li key={block.id}>
                  <Link to={`/genetic-testing#${block.id}`} className="inline-block py-1.5 text-brand-dark hover:underline">
                    {block.text}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <div className="space-y-10">
        {GUIDE_PATHS.map(({ id, title, slugs }) => (
          <section key={title} id={`${id}`} className="scroll-mt-24" aria-labelledby={`${id}-heading`}>
            <h2 id={`${id}-heading`} className="mb-4 text-2xl font-semibold text-ink">{title}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {slugs.map((slug) => {
                const guide = ARTICLES_BY_SLUG[slug]
                return (
                  <Card as="article" key={slug} className="flex flex-col">
                    <h3 className="font-serif text-xl font-semibold text-ink">
                      <Link to={`/understand/${slug}`} className="text-brand-dark underline decoration-brand-light underline-offset-4">
                        {guide.title}
                      </Link>
                    </h3>
                    <p className="mt-2 flex-1 text-ink-soft">{guide.summary}</p>
                    <p className="mt-3 text-sm text-ink-muted">{guide.readMinutes} min read · Sources included</p>
                  </Card>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      <section id="marker-reference" className="mt-16 scroll-mt-24">
        <h2 className="mb-2 text-2xl font-semibold text-ink">Marker reference</h2>
        <Link className="mb-3 inline-block font-medium text-brand-dark underline" to="/markers">Browse the biomarker atlas</Link>
        <p className="mb-6 max-w-reading text-ink-soft">
          A plain-language glossary of the markers that show up on hormone panels — what each measures,
          why you might test it, and the most common way it is misread. Grades reflect how useful the
          marker is for a typical person, not how often it is sold.
        </p>
        <div className="space-y-8">
          {groups.map((g) => (
            <div key={g}>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted">
                {GROUP_LABELS[g] ?? g}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {MARKERS.filter((m) => m.group === g).map((m) => (
                  <Card key={m.id} id={`marker-${m.id}`} className="scroll-mt-24 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-serif text-base font-semibold text-ink">{m.name}</p>
                        <p className="text-xs text-ink-muted">{m.short}</p>
                      </div>
                      {m.grade && <GradeBadge grade={m.grade} withLabel={false} />}
                    </div>
                    {m.measures ? (
                      <p className="mt-2 text-ink-soft">{m.measures}</p>
                    ) : (
                      <p className="mt-2 text-ink-muted">Educational description pending review.</p>
                    )}
                    {m.why && (
                      <p className="mt-2 text-ink-soft">
                        <span className="font-medium text-ink">Why: </span>
                        {m.why}
                      </p>
                    )}
                    {m.caveat && (
                      <p className="mt-2 text-ink-soft">
                        <span className="font-medium text-ink">Watch out: </span>
                        {m.caveat}
                      </p>
                    )}
                    {atlas.some(entry => entry.id === m.id) && (
                      <Link to={atlasPath(m.id)} className="mt-3 inline-block font-medium text-brand-dark underline">View methods and panels</Link>
                    )}
                    {m.typicalRange && (
                      <p className="mt-2 text-xs text-ink-muted">
                        Illustrative range: {m.typicalRange}
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="mt-10"><MedicalDisclaimer /></div>
    </Page>
  )
}
