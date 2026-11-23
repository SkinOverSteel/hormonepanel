import { Link } from 'react-router-dom'
import { Page, PageHeader, Card } from '../components/ui'
import { GradeBadge } from '../components/GradeBadge'
import { MedicalDisclaimer } from '../components/Disclosure'
import { ARTICLES } from '../data/articles'
import { MARKERS } from '../data/markers'
import { useSeo } from '../lib/seo'

const GROUP_LABELS: Record<string, string> = {
  androgens: 'Androgens',
  estrogens: 'Estrogens & female markers',
  pituitary: 'Pituitary signals',
  thyroid: 'Thyroid',
  adrenal: 'Adrenal',
  binding: 'Binding proteins',
  metabolic: 'Metabolic / safety',
}

export function Understand() {
  const groups = Array.from(new Set(MARKERS.map((m) => m.group)))
  useSeo({
    title: 'Understand hormone panels',
    description:
      'Start where you actually are: situational guides to reading hormone results, plus a plain-language glossary of every marker with an evidence grade.',
    path: '/understand',
  })
  return (
    <Page>
      <PageHeader
        eyebrow="Understand"
        title="Start where you actually are"
        lead="Pick the situation that matches you. Each path explains what the markers mean, how timing and collection change the numbers, and the clinical caveats — with an evidence grade on every claim."
      />

      <div className="mb-10">
        <MedicalDisclaimer />
      </div>

      <section>
        <h2 className="mb-5 text-2xl font-semibold text-ink">Situational entry points</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {ARTICLES.map((a) => (
            <Card as="article" key={a.slug} className="flex flex-col">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="rounded-full bg-brand-wash px-2.5 py-1 text-xs font-medium text-brand-dark">
                  {a.entryPoint}
                </span>
                <GradeBadge grade={a.grade} />
              </div>
              <h3 className="font-serif text-xl font-semibold text-ink">
                <Link to={`/understand/${a.slug}`} className="hover:text-brand-dark">
                  {a.title}
                </Link>
              </h3>
              <p className="mt-2 flex-1 text-ink-soft">{a.summary}</p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <Link to={`/understand/${a.slug}`} className="font-medium text-brand-dark hover:underline">
                  Read →
                </Link>
                <span className="text-ink-muted">
                  {a.readMinutes} min · updated {a.updated}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="mb-2 text-2xl font-semibold text-ink">Marker reference</h2>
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
                      <GradeBadge grade={m.grade} withLabel={false} />
                    </div>
                    <p className="mt-2 text-ink-soft">{m.measures}</p>
                    <p className="mt-2 text-ink-soft">
                      <span className="font-medium text-ink">Why: </span>
                      {m.why}
                    </p>
                    <p className="mt-2 text-ink-soft">
                      <span className="font-medium text-ink">Watch out: </span>
                      {m.caveat}
                    </p>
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
    </Page>
  )
}
