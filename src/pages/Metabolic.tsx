import { Link } from 'react-router-dom'
import { Page, PageHeader, Callout } from '../components/ui'
import { MedicalDisclaimer } from '../components/Disclosure'
import { CrossLink } from '../components/CrossLink'
import { MetabolicPanelCard } from '../components/MetabolicPanel'
import { GradeBadge } from '../components/GradeBadge'
import { METABOLIC_PANELS } from '../data/metabolicPanels'
import { useSeo } from '../lib/seo'

export function Metabolic() {
  useSeo({
    title: 'GLP-1-era metabolic panels',
    description:
      'Plain-language, evidence-graded groupings of the metabolic markers people ask about in the GLP-1 era — fasting glucose, A1c, lipids, fasting insulin and HOMA-IR — with an honest note on what each does and does not tell you. We sell nothing.',
    path: '/metabolic',
  })

  return (
    <Page>
      <PageHeader
        eyebrow="Metabolic"
        title="Metabolic panels, GLP-1 era"
        lead="The GLP-1 wave sent a lot of people to the lab for the first time. These are plain-language groupings of the metabolic markers people actually ask about — each with an evidence grade and an honest note on its limits. They are explanations, not order forms."
      />

      <div className="mb-8">
        <MedicalDisclaimer />
      </div>

      <Callout tone="key">
        Testing a marker, and deciding whether any medication is right for you, are two different
        things. Everything here helps you understand what a number means — it is not a readiness
        check, an endorsement of any drug, or a substitute for a clinician who knows your history.
      </Callout>

      <section className="mt-8">
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 className="text-2xl font-semibold text-ink">The panels</h2>
          <span className="flex items-center gap-2 text-sm text-ink-muted">
            grouping grade: <GradeBadge grade="A" withLabel={false} /> strong ·{' '}
            <GradeBadge grade="C" withLabel={false} /> limited
          </span>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {METABOLIC_PANELS.map((p) => (
            <MetabolicPanelCard key={p.id} panel={p} />
          ))}
        </div>
      </section>

      <section className="mt-14 max-w-reading">
        <h2 className="text-2xl font-semibold text-ink">Why a hormone site covers this</h2>
        <p className="mt-3 text-ink-soft">
          Metabolic health and sex hormones are wired together. Insulin resistance lowers{' '}
          <Link to="/understand#marker-shbg" className="text-brand-dark hover:underline">
            SHBG
          </Link>
          , which changes how much of your testosterone is actually free, and it sits at the center of
          PCOS. That is why metabolic markers show up on so many hormone panels — and why reading them
          well matters here, not just in a diabetes clinic.
        </p>
        <p className="mt-3 text-ink-soft">
          Want to put your own fasting numbers into context? The{' '}
          <Link to="/tools/metabolic-context" className="text-brand-dark hover:underline">
            metabolic context calculator
          </Link>{' '}
          estimates HOMA-IR and the triglyceride-to-HDL ratio in your browser — nothing is uploaded.
        </p>
      </section>

      <CrossLink
        body="Metabolic health and testosterone move together, especially in men. Our sibling site skinoversteel.com covers the deeper testosterone, body-composition and men's-health conversation that sits downstream of these numbers."
        href="https://skinoversteel.com"
        cta="Read the metabolic & testosterone guides on skinoversteel.com"
      />

      <p className="mt-8 text-sm text-ink-muted">
        Looking for a specific hormone concern instead?{' '}
        <Link to="/find" className="text-brand-dark hover:underline">
          Find the right panel for your situation →
        </Link>
      </p>
    </Page>
  )
}
