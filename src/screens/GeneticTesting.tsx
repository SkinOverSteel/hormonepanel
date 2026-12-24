import { Link } from 'react-router-dom'
import { BiomarkerShowcaseCard } from '../components/BiomarkerShowcaseCard'
import { MedicalDisclaimer } from '../components/Disclosure'
import { Callout, Card, Page, PageHeader } from '../components/ui'
import { GENETIC_TESTING_PAGE } from '../data/homepage'
import { useSeo } from '../lib/seo'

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
      <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <MedicalDisclaimer />
          <h2 className="mt-6 text-2xl font-semibold text-ink">What these reports usually list</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
            {GENETIC_TESTING_PAGE.covers.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Callout tone="note">{GENETIC_TESTING_PAGE.mthfr}</Callout>
          <p className="text-sm leading-relaxed text-ink-soft">
            For a public overview of genetic testing, read the{' '}
            <a
              href={GENETIC_TESTING_PAGE.medlinePlus.href}
              className="font-semibold text-brand-dark underline underline-offset-4"
              rel="noopener noreferrer"
              target="_blank"
            >
              {GENETIC_TESTING_PAGE.medlinePlus.label}
            </a>
            . That page is a secondary reference, not a hormonepanel listing.
          </p>
          <p className="mt-4">
            <Link to="/understand" className="font-semibold text-brand-dark underline underline-offset-4">
              Back to hormone guides
            </Link>
          </p>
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
            sizes="(min-width: 72rem) 420px, (min-width: 48rem) 40vw, calc(100vw - 4.5rem)"
          />
        </Card>
      </div>
    </Page>
  )
}
