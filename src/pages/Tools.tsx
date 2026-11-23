import { Link } from 'react-router-dom'
import { Page, PageHeader, Card } from '../components/ui'
import { MedicalDisclaimer } from '../components/Disclosure'
import { useSeo } from '../lib/seo'

const TOOLS = [
  {
    to: '/tools/bioavailable-testosterone',
    title: 'Bioavailable testosterone calculator',
    body: 'Estimate free and bioavailable testosterone from total T, SHBG, and albumin using the standard Vermeulen method — the right way to read a borderline total.',
    tag: 'Calculator',
  },
  {
    to: '/tools/panel-completeness',
    title: 'Panel completeness checker',
    body: 'Select or paste the markers in a panel, pick your concern, and see which core markers are covered, which are missing, and where a panel is padded with low-yield tests.',
    tag: 'Checker',
  },
  {
    to: '/tools/timing-prep',
    title: 'Timing & prep checklist',
    body: 'Generate a personalized before-your-draw checklist — fasting, time of day, medications, and cycle timing — so your results are actually interpretable.',
    tag: 'Generator',
  },
  {
    to: '/tools/results-worksheet',
    title: 'Results interpretation worksheet',
    body: 'Turn your numbers and symptoms into a one-page summary to bring to a clinician. Everything stays in your browser; nothing is uploaded.',
    tag: 'Worksheet',
  },
  {
    to: '/tools/metabolic-context',
    title: 'Metabolic context calculator',
    body: 'Estimate HOMA-IR from fasting glucose and insulin, and the triglyceride-to-HDL ratio — the metabolic surrogates people ask about in the GLP-1 era. Runs entirely in your browser.',
    tag: 'Calculator',
  },
]

export function Tools() {
  useSeo({
    title: 'Hormone panel tools',
    description:
      'Browser-only tools that stay on your device: a bioavailable testosterone calculator, a panel completeness checker, a timing & prep checklist, and a results worksheet for your clinician.',
    path: '/tools',
  })
  return (
    <Page>
      <PageHeader
        eyebrow="Measure"
        title="Browser-only tools"
        lead="Practical tools that run entirely in your browser. Nothing you enter is sent anywhere, stored on a server, or tied to you. They help you prepare, check, and interpret — they do not diagnose."
      />
      <div className="mb-10">
        <MedicalDisclaimer />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {TOOLS.map((t) => (
          <Card key={t.to} className="flex flex-col">
            <span className="mb-2 w-fit rounded-full bg-brand-wash px-2.5 py-0.5 text-xs font-medium text-brand-dark">
              {t.tag}
            </span>
            <h2 className="font-serif text-xl font-semibold text-ink">
              <Link to={t.to} className="hover:text-brand-dark">
                {t.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1 text-ink-soft">{t.body}</p>
            <Link
              to={t.to}
              className="mt-4 inline-flex items-center gap-1 font-medium text-brand-dark hover:gap-2"
            >
              Open tool <span aria-hidden>→</span>
            </Link>
          </Card>
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-muted">
        A privacy note: these tools use no analytics on your inputs and make no network calls with your
        data. You can confirm by opening your browser&apos;s network tab.
      </p>
    </Page>
  )
}
