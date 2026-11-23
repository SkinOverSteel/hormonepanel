import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Page, PageHeader, Callout, Card } from '../components/ui'
import { AffiliateDisclosure } from '../components/Disclosure'
import { PANELS, DATA_IS_PLACEHOLDER } from '../data/panels'
import { assessAssay } from '../lib/assay'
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
  if (p.priceUsd != null) {
    score += 1
    reasons.push('Price published up front')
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
  useSeo({
    title: 'Find a testing option',
    description:
      'A directory of hormone testing options ranked by a transparency score built from verifiable criteria — lab accreditation, upfront pricing, disclosed contents. Never ranked by affiliate payout.',
    path: '/find',
  })
  const ranked = useMemo(() => {
    return [...PANELS]
      .map((p) => ({ panel: p, ...transparencyScore(p) }))
      .sort((a, b) => b.score - a.score || a.panel.seller.localeCompare(b.panel.seller))
  }, [])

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

      <div className="mt-6 space-y-4">
        {ranked.map(({ panel, score, reasons }, idx) => (
          <Card key={panel.id} className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex gap-4">
              <div className="grid h-10 w-10 flex-none place-items-center rounded-full bg-brand-wash font-serif text-lg font-semibold text-brand-dark">
                {idx + 1}
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-ink">{panel.name}</p>
                <p className="text-sm text-ink-muted">{panel.seller}</p>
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
                  rel="noopener noreferrer nofollow sponsored"
                  className="font-medium text-brand-dark hover:underline"
                >
                  Visit ↗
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

      <div className="mt-8">
        <AffiliateDisclosure />
      </div>
    </Page>
  )
}
