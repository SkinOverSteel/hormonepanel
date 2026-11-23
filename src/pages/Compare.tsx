import { Link, useSearchParams } from 'react-router-dom'
import { track } from '@vercel/analytics'
import { Page, PageHeader, Callout } from '../components/ui'
import { AffiliateDisclosure } from '../components/Disclosure'
import { PANELS, DATA_IS_PLACEHOLDER } from '../data/panels'
import { CONCERNS } from '../data/concerns'
import { markerName } from '../data/markers'
import { assessAssay } from '../lib/assay'
import { AssayBadge } from '../components/AssayBadge'
import { useSeo } from '../lib/seo'

function priceLabel(p: (typeof PANELS)[number]): string {
  if (p.priceUsd == null) return 'Check seller for price'
  return `$${p.priceUsd + (p.requiredFeeUsd ?? 0)}`
}

export function Compare() {
  const [params, setParams] = useSearchParams()
  const concern = CONCERNS.find(({ id }) => id === params.get('concern'))?.id ?? 'all'
  const collectionParam = params.get('collection')
  const assayParam = params.get('assay')
  const collection = collectionParam === 'at-home' || collectionParam === 'lab' ? collectionParam : 'all'
  const assay = assayParam === 'reference' || assayParam === 'disclosed' ? assayParam : 'all'

  function setFilter(key: string, value: string) {
    const updated = new URLSearchParams(params)
    if (value === 'all') updated.delete(key)
    else updated.set(key, value)
    setParams(updated, { preventScrollReset: true })
  }

  useSeo({
    title: 'Compare hormone panels & prices',
    description:
      'A filterable comparison of popular hormone panels — markers, collection method, price, turnaround, and trust signals — built from each seller’s own listing. Ranked by nothing you need to second-guess.',
    path: '/compare',
  })

  const rows = PANELS.filter((p) => {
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

  const filtersActive = concern !== 'all' || collection !== 'all' || assay !== 'all'
  return (
    <Page>
      <PageHeader
        eyebrow="Compare"
        title="What each panel includes, and what it costs"
        lead="Compare regular prices, included markers, and collection methods using each seller’s published listing."
      />

      {DATA_IS_PLACEHOLDER && (
        <Callout tone="caution">
          <strong>Pre-launch data.</strong> The listings below are structural placeholders. Prices and
          marker lists are illustrative and have <em>not</em> yet been verified against each seller’s
          live page — never cite these numbers as current. Each row shows its own "last verified" status.
        </Callout>
      )}

      <div className="mb-6 flex flex-wrap gap-4">
        <label className="min-w-0 w-full text-sm sm:w-auto">
          <span className="mb-1 block font-medium text-ink">Concern</span>
          <select
            value={concern}
            onChange={(e) => setFilter('concern', e.target.value)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 sm:w-auto"
          >
            <option value="all">All concerns</option>
            {CONCERNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 w-full text-sm sm:w-auto">
          <span className="mb-1 block font-medium text-ink">Collection</span>
          <select
            value={collection}
            onChange={(e) => setFilter('collection', e.target.value)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 sm:w-auto"
          >
            <option value="all">Any method</option>
            <option value="at-home">At-home</option>
            <option value="lab">Lab draw</option>
          </select>
        </label>
        <label className="min-w-0 w-full text-sm sm:w-auto">
          <span className="mb-1 block font-medium text-ink">Assay quality</span>
          <select
            value={assay}
            onChange={(e) => setFilter('assay', e.target.value)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 sm:w-auto"
          >
            <option value="all">Any assay quality</option>
            <option value="reference">Reference-grade only</option>
            <option value="disclosed">Discloses its methods</option>
          </select>
        </label>
        {filtersActive && (
          <button
            onClick={() => setParams({}, { preventScrollReset: true })}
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

      <p className="mb-3 text-sm text-ink-muted" role="status">
        {rows.length === 1 ? '1 panel' : `${rows.length} panels`} · Regular prices include listed required fees.
        Check the seller for promotions and optional services.
      </p>
      <ul className="grid gap-4 lg:grid-cols-2">
        {rows.map((p) => {
          const assessment = assessAssay(p)
          return (
            <li key={p.id} className="flex min-w-0 flex-col rounded-xl border border-line bg-surface p-5">
              <p className="text-sm text-ink-muted">{p.seller}</p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-ink">{p.name}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 rounded-lg bg-paper p-3 text-sm">
                <div>
                  <dt className="text-ink-muted">Listed total</dt>
                  <dd className="font-semibold text-ink">{priceLabel(p)}</dd>
                  {p.priceNote && <dd className="mt-1 text-ink-muted">{p.priceNote}</dd>}
                </div>
                <div>
                  <dt className="text-ink-muted">Collection</dt>
                  <dd className="font-medium text-ink">{p.collection}</dd>
                  <dt className="mt-2 text-ink-muted">Last checked</dt>
                  <dd><time dateTime={p.lastVerified}>{p.lastVerified}</time></dd>
                </div>
              </dl>
              <h3 className="mt-4 text-sm font-semibold text-ink">Markers covered here</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {p.markers.map((marker) => (
                  <li key={marker} className="rounded border border-line px-2 py-1 text-sm text-ink-soft">
                    {markerName(marker)}
                  </li>
                ))}
              </ul>
              <details className="my-4 text-sm text-ink-soft">
                <summary className="cursor-pointer font-medium text-brand-dark">Assay, turnaround and lab details</summary>
                <div className="mt-3 space-y-2">
                  <AssayBadge tier={assessment.tier} label={assessment.label} />
                  {assessment.caveats[0] && <p>{assessment.caveats[0]}</p>}
                  <p>{p.turnaround}</p>
                  <p>{p.cliaLab ? 'CLIA lab' : 'CLIA unconfirmed'} · {p.physicianReview ? 'Physician review' : 'No physician review'} · HSA/FSA {p.hsaFsaEligible}</p>
                </div>
              </details>
              <div className="mt-auto border-t border-line pt-3">
                <a
                  href={p.sourceUrl}
                  target="_blank"
                  rel={p.affiliate ? 'noopener noreferrer nofollow sponsored' : 'noopener noreferrer'}
                  className="inline-block py-2 font-medium text-brand-dark underline decoration-brand-light underline-offset-4"
                  onClick={() => track('Comparison seller click', { panel: p.id })}
                >
                  View listing at {p.seller.split(' / ')[0]}
                </a>
                {p.affiliate && (
                  <p className="text-sm text-ink-muted">We may earn a referral fee on qualifying purchases.</p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {rows.length === 0 && <p className="rounded-xl border border-line p-5 text-ink-muted">No panels match these filters.</p>}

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
