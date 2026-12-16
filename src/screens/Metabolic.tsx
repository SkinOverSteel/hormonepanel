import { Link } from 'react-router-dom'
import { Page, PageHeader, Callout } from '../components/ui'
import { BiomarkerShowcaseCard } from '../components/BiomarkerShowcaseCard'
import { MedicalDisclaimer } from '../components/Disclosure'
import { MetabolicPanelCard } from '../components/MetabolicPanel'
import { GradeBadge } from '../components/GradeBadge'
import { METABOLIC_PANELS } from '../data/metabolicPanels'
import { useSeo } from '../lib/seo'

export function Metabolic() {
  useSeo({
    title: 'GLP-1 era metabolic panels',
    description:
      'Evidence-graded guide to metabolic markers in the GLP-1 era: fasting glucose, A1c, lipids, fasting insulin, and HOMA-IR.',
    path: '/metabolic',
  })

  return (
    <Page>
      <PageHeader
        eyebrow="Metabolic"
        title="Understand blood biomarkers"
        lead="Explore the glucose, insulin and lipid markers discussed in broader blood work, including during GLP-1 care. Each panel explains what it measures and where its evidence has limits."
      />

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <MedicalDisclaimer />
          <Callout tone="key">
            Testing a marker, and deciding whether any medication is right for you, are two different
            things. Everything here helps you understand what a number means — it is not a readiness
            check, an endorsement of any drug, or a substitute for a clinician who knows your history.
          </Callout>
          <p className="text-sm leading-relaxed text-ink-soft">
            The ApoB example shows how a lab reference interval and a hypothetical target can differ.
            Discuss any personal target with your clinician.
          </p>
        </div>
        <BiomarkerShowcaseCard
          motif="blood" example="apob" wide
          artwork={{ slot: 'blood-marker-interpretation', height: 675 }}
          sizes="(min-width: 72rem) 505px, (min-width: 64rem) 44vw, calc(100vw - 2rem)"
        />
      </div>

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

      <p className="mt-8 text-sm text-ink-muted">
        Looking for a specific hormone concern instead?{' '}
        <Link to="/find" className="text-brand-dark hover:underline">
          Find the right panel for your situation →
        </Link>
      </p>
    </Page>
  )
}
