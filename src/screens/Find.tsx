import { PROVIDERS } from '../data/providers'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, PageHeader, Callout, Card } from '../components/ui'
import { AffiliateDisclosure } from '../components/Disclosure'
import { PANELS, DATA_IS_PLACEHOLDER } from '../data/panels'
import { CONCERNS, CONCERNS_BY_ID } from '../data/concerns'
import { panelsForConcern } from '../data/concernPanels'
import { panelTotalUsd } from '../lib/panelPrice'
import { assessAssay } from '../lib/assay'
import { analyzePanelForConcern } from '../lib/completeness'
import { AssayBadge } from '../components/AssayBadge'
import { useSeo } from '../lib/seo'

// Transparency score is derived from published, checkable criteria only —
// never from affiliate payout. Each point is something a buyer can verify.
function transparencyScore(p: (typeof PANELS)[number]): { score: number; reasons: string[] } {
  const reasons: string[] = []
  let score = 0
  if (p.cliaLab) {
    score += 2
    reasons.push('Runs in a CLIA-certified lab')
  }
  if (panelTotalUsd(p) !== null) {
    score += 1
    reasons.push('Regular price and required testing fees confirmed')
  }
  if (p.physicianReview) {
    score += 1
    reasons.push('Includes physician review')
  }
  if (p.markers.length >= 5) {
    score += 1
    reasons.push('Discloses a detailed marker list')
  }
  if (p.hsaFsaEligible !== 'varies') {
    score += 1
    reasons.push('Clear HSA/FSA eligibility')
  }
  return { score, reasons }
}

export function Find() {
  const [concernId, setConcernId] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'transparency' | 'completeness' | 'cost'>('transparency')

  useSeo({
    title: 'Find a testing option',
    description:
      'Directory of hormone testing options ranked by verifiable transparency criteria: CLIA accreditation, upfront pricing, and disclosed markers.',
    path: '/find',
  })
  const activeConcern = concernId === 'all' ? undefined : CONCERNS_BY_ID[concernId]
  const canScore = Boolean(activeConcern && activeConcern.coreMarkers.length > 0)
  const effectiveSort = canScore ? sortBy : 'transparency'
  const ranked = useMemo(() => {
    const concernForSort = activeConcern ?? CONCERNS[0]
    return panelsForConcern(PANELS, concernId)
      .map((p) => ({
        panel: p,
        ...transparencyScore(p),
        concernAnalysis: analyzePanelForConcern(p, concernForSort),
      }))
      .sort((a, b) => {
        if (effectiveSort === 'completeness') {
          return (
            b.concernAnalysis.coverage - a.concernAnalysis.coverage ||
            b.score - a.score ||
            PROVIDERS[a.panel.providerId].name.localeCompare(PROVIDERS[b.panel.providerId].name)
          )
        }
        if (effectiveSort === 'cost') {
          const ca = a.concernAnalysis.costPerRelevantMarker ?? Number.POSITIVE_INFINITY
          const cb = b.concernAnalysis.costPerRelevantMarker ?? Number.POSITIVE_INFINITY
          return ca - cb || b.score - a.score || PROVIDERS[a.panel.providerId].name.localeCompare(PROVIDERS[b.panel.providerId].name)
        }
        return b.score - a.score || PROVIDERS[a.panel.providerId].name.localeCompare(PROVIDERS[b.panel.providerId].name)
      })
  }, [activeConcern, concernId, effectiveSort])

  return (
    <Page>
      <PageHeader
        eyebrow="Find"
        title="Testing options, ranked by transparency"
        lead="A curated directory ordered by published trust criteria — lab accreditation, upfront pricing, disclosed contents — and never by what a seller pays us. Affiliate relationships are labeled on every entry."
      />

      <Callout tone="key">
        How the order works: each option earns points only for things you can verify yourself (CLIA
        lab, published price, disclosed markers, stated HSA/FSA eligibility, physician review).
        Affiliate status is shown but contributes <strong>zero</strong> to the ranking.{' '}
        <Link to="/methodology#ranking" className="underline">
          Full ranking criteria
        </Link>
        . Each option also shows an <strong>assay-quality</strong> signal — how the hormones are
        actually measured — which is informational and does <strong>not</strong> affect the order.{' '}
        <Link to="/methodology#assay" className="underline">
          How assay quality is assessed
        </Link>
        .
      </Callout>

      {DATA_IS_PLACEHOLDER && (
        <Callout tone="caution">
          <strong>Pre-launch directory.</strong> Entries are placeholders pending verification against
          each seller&apos;s live page. Treat scores and details as a demonstration of the method, not
          current fact.
        </Callout>
      )}

      <div className="mt-6 flex flex-wrap gap-4">
        <label className="w-full min-w-0 text-sm sm:w-auto">
          <span className="mb-1 block font-medium text-ink">Concern</span>
          <select
            value={concernId}
            onChange={(e) => setConcernId(e.target.value)}
            className="w-full max-w-full rounded-xl border border-line bg-surface px-3 py-2"
          >
            <option value="all">All concerns</option>
            {CONCERNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="w-full min-w-0 text-sm sm:w-auto">
          <span className="mb-1 block font-medium text-ink">Sort by</span>
          <select
            value={effectiveSort}
            disabled={!canScore}
            onChange={(e) => setSortBy(e.target.value as 'transparency' | 'completeness' | 'cost')}
            className="w-full max-w-full rounded-xl border border-line bg-surface px-3 py-2"
          >
            <option value="transparency">Transparency score</option>
            <option value="completeness">Completeness for concern</option>
            <option value="cost">Lowest cost / relevant marker</option>
          </select>
        </label>
      </div>

      {activeConcern && !canScore && (
        <p className="mt-3 text-sm text-ink-soft">{activeConcern.description}</p>
      )}

      <p className="mt-4 text-sm text-ink-muted" role="status">
        {ranked.length === 1 ? '1 panel' : `${ranked.length} panels`}
        {activeConcern ? ` for ${activeConcern.label}` : ''}
      </p>

      {ranked.length === 0 ? (
        <p className="mt-4 rounded-xl border border-line p-5 text-ink-muted">
          No listed panels are mapped to this concern. Choose All concerns to see the full directory,
          or pick another concern.
        </p>
      ) : (
      <div className="mt-6 space-y-4">
        {ranked.map(({ panel, score, reasons }, idx) => (
          <Card as="article" key={panel.id} className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex min-w-0 gap-3 sm:gap-4">
              <div className="grid h-10 w-10 flex-none place-items-center rounded-full bg-brand-wash font-serif text-lg font-semibold text-brand-dark">
                {idx + 1}
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-semibold text-ink">{panel.name}</h2>
                <p className="text-sm text-ink-muted">{PROVIDERS[panel.providerId].name} / {PROVIDERS[panel.providerId].domain}</p>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                  {reasons.map((r) => (
                    <li key={r} className="flex items-center gap-1.5">
                      <span className="text-brand-dark" aria-hidden>
                        ✓
                      </span>
                      {r}
                    </li>
                  ))}
                </ul>
                {(() => {
                  const a = assessAssay(panel)
                  return (
                    <div className="mt-3">
                      <AssayBadge tier={a.tier} label={a.label} />
                      {(a.strengths.length > 0 || a.caveats.length > 0 || a.notes.length > 0) && (
                        <ul className="mt-1.5 space-y-0.5 text-xs text-ink-muted">
                          {a.strengths.map((s) => (
                            <li key={s}>+ {s}</li>
                          ))}
                          {a.notes.map((n) => (
                            <li key={n}>· {n}</li>
                          ))}
                          {a.caveats.map((c) => (
                            <li key={c}>− {c}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )
                })()}
                {panel.notes && <p className="mt-2 max-w-xl text-sm text-ink-muted">{panel.notes}</p>}
              </div>
            </div>
            <div className="flex flex-none items-center gap-4 md:flex-col md:items-end">
              <div className="text-right">
                <p className="font-serif text-2xl font-semibold text-ink">{score}</p>
                <p className="text-xs text-ink-muted">transparency pts</p>
              </div>
              <div className="text-right">
                <a
                  href={panel.sourceUrl}
                  target="_blank"
                  rel={panel.affiliate ? 'noopener noreferrer nofollow sponsored' : 'noopener noreferrer'}
                  className="inline-flex min-h-11 items-center font-semibold text-brand-dark underline underline-offset-4"
                >
                  View seller listing
                </a>
                {panel.affiliate && (
                  <p className="text-[0.7rem] font-medium uppercase tracking-wide text-accent">
                    Affiliate link
                  </p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      )}

      <div className="mt-8">
        <AffiliateDisclosure />
      </div>
    </Page>
  )
}
