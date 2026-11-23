import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, PageHeader, Callout } from '../components/ui'
import { AffiliateDisclosure } from '../components/Disclosure'
import { PANELS, DATA_IS_PLACEHOLDER } from '../data/panels'
import { CONCERNS } from '../data/concerns'
import { markerName } from '../data/markers'
import { assessAssay } from '../lib/assay'
import { AssayBadge } from '../components/AssayBadge'
import { useSeo } from '../lib/seo'

function priceLabel(p: (typeof PANELS)[number]): string {
  if (p.priceUsd == null) return '—'
  return `$${p.priceUsd}`
}

export function Compare() {
  const [concern, setConcern] = useState<string>('all')
  const [collection, setCollection] = useState<string>('all')
  const [assay, setAssay] = useState<string>('all')
  useSeo({
    title: 'Compare hormone panels & prices',
    description:
      'A filterable comparison of popular hormone panels — markers, collection method, price, turnaround, and trust signals — built from each seller’s own listing. Ranked by nothing you need to second-guess.',
    path: '/compare',
  })

  const rows = useMemo(() => {
    return PANELS.filter((p) => {
      if (concern !== 'all' && !p.marketedFor.includes(concern)) return false
      if (collection === 'at-home' && !p.collection.includes('home')) return false
      if (collection === 'lab' && !p.collection.includes('lab')) return false
      if (assay !== 'all') {
        const tier = assessAssay(p).tier
        if (assay === 'reference' && tier !== 'reference') return false
        if (assay === 'disclosed' && tier === 'undisclosed') return false
      }
      return true
    })
  }, [concern, collection, assay])

  const filtersActive = concern !== 'all' || collection !== 'all' || assay !== 'all'
  const clearFilters = () => {
    setConcern('all')
    setCollection('all')
    setAssay('all')
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Compare"
        title="What each panel includes, and what it costs"
        lead="Living comparison tables of popular options, built from what each seller lists on their own page. Sorted by nothing you need to second-guess — you can see every input and decide for yourself."
      />

      {DATA_IS_PLACEHOLDER && (
        <Callout tone="caution">
          <strong>Pre-launch data.</strong> The listings below are structural placeholders. Prices and
          marker lists are illustrative and have <em>not</em> yet been verified against each seller’s
          live page — never cite these numbers as current. Each row shows its own "last verified" status.
        </Callout>
      )}

      <div className="mb-6 flex flex-wrap gap-4">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Concern</span>
          <select
            value={concern}
            onChange={(e) => setConcern(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2"
          >
            <option value="all">All concerns</option>
            {CONCERNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Collection</span>
          <select
            value={collection}
            onChange={(e) => setCollection(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2"
          >
            <option value="all">Any method</option>
            <option value="at-home">At-home</option>
            <option value="lab">Lab draw</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Assay quality</span>
          <select
            value={assay}
            onChange={(e) => setAssay(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2"
          >
            <option value="all">Any assay quality</option>
            <option value="reference">Reference-grade only</option>
            <option value="disclosed">Discloses its methods</option>
          </select>
        </label>
        {filtersActive && (
          <button
            onClick={clearFilters}
            className="self-end rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink-soft hover:border-brand-light"
          >
            Clear filters
          </button>
        )}
      </div>

      {assay !== 'all' && (
        <p className="mb-4 max-w-reading text-sm text-ink-muted">
          Filtering by assay quality narrows to how hormones are measured — many sellers don&apos;t
          disclose their method, so a short list here often means the information simply isn&apos;t
          published.{' '}
          <Link to="/methodology#assay" className="text-brand-dark hover:underline">
            How assay quality is assessed
          </Link>
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[820px] border-collapse text-sm">
          <thead>
            <tr className="bg-surface text-left text-ink">
              <th className="p-3 font-semibold">Panel</th>
              <th className="p-3 font-semibold">Markers &amp; assay</th>
              <th className="p-3 font-semibold">Collection</th>
              <th className="p-3 font-semibold">Price</th>
              <th className="p-3 font-semibold">Turnaround</th>
              <th className="p-3 font-semibold">Trust signals</th>
              <th className="p-3 font-semibold">Link</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-line align-top">
                <td className="p-3">
                  <p className="font-medium text-ink">{p.name}</p>
                  <p className="text-xs text-ink-muted">{p.seller}</p>
                  <p className="mt-1 text-xs text-ink-muted">Verified: {p.lastVerified}</p>
                </td>
                <td className="p-3">
                  <div className="flex max-w-[16rem] flex-wrap gap-1">
                    {p.markers.map((m) => (
                      <span
                        key={m}
                        className="rounded border border-line bg-paper px-1.5 py-0.5 text-xs text-ink-soft"
                      >
                        {markerName(m)}
                      </span>
                    ))}
                  </div>
                  {(() => {
                    const a = assessAssay(p)
                    return (
                      <div className="mt-2">
                        <AssayBadge tier={a.tier} label={a.label} />
                        {a.caveats.length > 0 && (
                          <p className="mt-1 max-w-[16rem] text-[0.7rem] leading-snug text-ink-muted">
                            {a.caveats[0]}
                          </p>
                        )}
                      </div>
                    )
                  })()}
                </td>
                <td className="p-3 text-ink-soft">{p.collection}</td>
                <td className="p-3">
                  <span className="font-medium text-ink">{priceLabel(p)}</span>
                  {p.priceNote && <p className="text-xs text-ink-muted">{p.priceNote}</p>}
                </td>
                <td className="p-3 text-ink-soft">{p.turnaround}</td>
                <td className="p-3">
                  <ul className="space-y-0.5 text-xs text-ink-soft">
                    <li>{p.cliaLab ? '✓ CLIA lab' : '— CLIA unconfirmed'}</li>
                    <li>{p.physicianReview ? '✓ Physician review' : '— No physician review'}</li>
                    <li>HSA/FSA: {p.hsaFsaEligible}</li>
                  </ul>
                </td>
                <td className="p-3">
                  <a
                    href={p.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow sponsored"
                    className="font-medium text-brand-dark hover:underline"
                  >
                    Seller page ↗
                  </a>
                  {p.affiliate && (
                    <p className="mt-1 text-[0.7rem] font-medium uppercase tracking-wide text-accent">
                      Affiliate
                    </p>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-ink-muted">
                  No panels match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm text-ink-muted">
        Marker lists reflect each seller’s own description and may abbreviate assay details (for
        example, whether a "free testosterone" is calculated or the less reliable direct method).
        Always confirm on the seller’s page.{' '}
        <Link to="/understand/mens-t-vs-broader-panel" className="text-brand-dark hover:underline">
          Why assay method matters →
        </Link>
      </p>

      <div className="mt-8">
        <AffiliateDisclosure />
      </div>
    </Page>
  )
}
