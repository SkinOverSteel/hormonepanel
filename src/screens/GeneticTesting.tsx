import { Link } from 'react-router-dom'
import { ArticleBody } from '../components/ArticleBody'
import { BiomarkerShowcaseCard } from '../components/BiomarkerShowcaseCard'
import { MedicalDisclaimer } from '../components/Disclosure'
import { SourceList } from '../components/SourceList'
import { Callout, Card, Page, PageHeader } from '../components/ui'
import { GENETIC_MODULES, GENETIC_TESTING_PAGE } from '../data/genetics'
import { useSeo } from '../lib/seo'

const headings = GENETIC_MODULES.filter((block) => block.type === 'h2')
const sourceIds = [...new Set(GENETIC_MODULES.flatMap((block) => block.sources ?? []))]

export function GeneticTesting() {
  useSeo({
    title: GENETIC_TESTING_PAGE.title,
    description: GENETIC_TESTING_PAGE.description,
    path: '/genetic-testing',
  })

  return (
    <Page>
      <PageHeader
        eyebrow="Genetic testing"
        title="What a consumer genetic report covers"
        lead={GENETIC_TESTING_PAGE.lead}
      />
      <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          <MedicalDisclaimer />
          <Callout tone="note">
            {GENETIC_TESTING_PAGE.reviewNote}{' '}
            <Link to="/methodology#grading" className="underline">How we grade A–D</Link>
          </Callout>
          <nav aria-label="On this page" className="my-8 rounded-2xl border border-line bg-card px-4 py-4">
            <p className="text-sm font-semibold text-ink">On this page</p>
            <ul className="mt-2 text-sm">
              {headings.map(({ id, text }) => (
                <li key={id}>
                  <a href={`#${id}`} className="inline-block py-1.5 text-brand-dark hover:underline">{text}</a>
                </li>
              ))}
              <li><a href="#sources" className="inline-block py-1.5 text-brand-dark hover:underline">Sources</a></li>
            </ul>
          </nav>
          <ArticleBody blocks={GENETIC_MODULES} sourceIds={sourceIds} />
          <SourceList ids={sourceIds} />
          <nav aria-label="Next steps" className="mt-8 rounded-2xl border border-line bg-card p-5">
            <h2 className="font-serif text-lg font-semibold text-ink">Next steps</h2>
            <ul className="mt-2 text-sm">
              <li>
                <Link to="/tools/results-worksheet" className="inline-block py-1.5 text-brand-dark underline">
                  Build a results worksheet for your clinician
                </Link>
              </li>
              <li>
                <Link to="/understand/labs-in-hand-no-context" className="inline-block py-1.5 text-brand-dark underline">
                  Read a hormone report step by step
                </Link>
              </li>
              <li>
                <Link to="/understand" className="inline-block py-1.5 text-brand-dark underline">
                  Browse hormone guides
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <Card as="article">
          <h2 className="text-xl font-semibold text-ink">Sample report context</h2>
          <p className="mb-4 mt-2 text-sm text-ink-soft">
            A report may name a gene and a specific variant. The example shows why clinical context matters.
          </p>
          <BiomarkerShowcaseCard
            motif="dna"
            example="mthfr"
            wide
            artwork={{ slot: 'genetic-testing', height: 675 }}
            sizes="(min-width: 72rem) 400px, (min-width: 64rem) 34vw, calc(100vw - 4.5rem)"
          />
        </Card>
      </div>
    </Page>
  )
}
