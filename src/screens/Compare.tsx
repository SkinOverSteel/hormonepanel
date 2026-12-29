import { useState } from 'react'
import { availability, regions } from '../../data/availability'
import { coverage, limit, method, selectedPanels } from '../lib/comparison'
import { Availability, PriceHistory, ShareComparison } from '../components/PanelDetails'
import { atlasPath } from '../../data/atlas'
import { PROVIDERS } from '../data/providers'
import { Link, useSearchParams } from 'react-router-dom'
import { track } from '@vercel/analytics'
import { BiomarkerShowcaseCard } from '../components/BiomarkerShowcaseCard'
import { Page, PageHeader, Callout } from '../components/ui'
import { AffiliateDisclosure } from '../components/Disclosure'
import { PANELS, DATA_IS_PLACEHOLDER } from '../data/panels'
import { CONCERNS } from '../data/concerns'
import { panelMatchesConcern } from '../data/concernPanels'
import { markerName } from '../data/markers'
import { mappedMarkerSummary } from '../lib/markerCoverage'
import { assessAssay } from '../lib/assay'
import { analyzePanelForConcern } from '../lib/completeness'
import { AssayBadge } from '../components/AssayBadge'
import { useSeo } from '../lib/seo'
import { panelPriceLabel, panelTotalUsd } from '../lib/panelPrice'
import { WORKSHEET_HREF, WORKSHEET_LABEL } from '../../lib/fees'

type Panel = (typeof PANELS)[number]

function Price({ panel }: { panel: Panel }) {
  return (
    <>
      <p className="font-semibold text-ink">{panelPriceLabel(panel)}</p>
      {panel.priceNote && <p className="mt-1 text-ink-muted">{panel.priceNote}</p>}
      {panelTotalUsd(panel) === null && (
        <Link to={WORKSHEET_HREF} className="mt-1 inline-block py-1 text-brand-dark underline">
          {WORKSHEET_LABEL}
        </Link>
      )}
    </>
  )
}

function SellerLink({ panel }: { panel: Panel }) {
  return (
    <>
      <a
        href={panel.sourceUrl}
        target="_blank"
        rel={panel.affiliate ? 'noopener noreferrer nofollow sponsored' : 'noopener noreferrer'}
        className="inline-block py-2 font-medium text-brand-dark underline decoration-brand-light underline-offset-4"
        onClick={() =>
          track('Comparison seller click', {
            provider: panel.providerId,
            affiliate: panel.affiliate,
          })
        }
      >
        View listing at {PROVIDERS[panel.providerId].name}
      </a>
      {panel.affiliate && (
        <p className="text-sm text-ink-muted">Affiliate link. We may earn a referral fee on qualifying purchases.</p>
      )}
    </>
  )
}

function PerimenopauseComparison() {
  const quest = PANELS.find(({ id }) => id === 'quest-menopause')
  const labcorp = PANELS.find(({ id }) => id === 'labcorp-menopause')
  if (DATA_IS_PLACEHOLDER || !quest || !labcorp) return null

  const panels = [quest, labcorp]
  const underBudget = panels.every((panel) => {
    const total = panelTotalUsd(panel)
    return total !== null && total < 175
  })
  const shared = quest.markers.filter((marker) => labcorp.markers.includes(marker))
  const comparison = new URLSearchParams([
    ['concern', 'perimenopause'],
    ...panels.map(({ id }) => ['panel', id]),
  ])
  return (
    <section id="perimenopause-comparison" aria-labelledby="perimenopause-heading"
      className="mb-8 scroll-mt-24 overflow-hidden rounded-3xl border border-line bg-card lg:grid lg:grid-cols-[1fr_2fr]">
      <BiomarkerShowcaseCard
        motif="rhythm" example="estradiol"
        artwork={{ slot: 'perimenopause-comparison', height: 675, legacy: { height: 600 } }}
        sizes="(min-width: 72rem) 340px, (min-width: 64rem) 31vw, calc(100vw - 4rem)"
        wide className="mx-4 mt-4 self-start lg:mb-4"
      />
      <div className="p-5 sm:p-6">
        <h2 id="perimenopause-heading" className="font-serif text-2xl font-semibold text-ink">
          {underBudget ? 'What do two perimenopause panels under $175 include?' : 'What do two perimenopause lab panels include?'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Both use an in-person blood draw and list {shared.map(markerName).join(', ')}.
          Here’s where the listed markers and regular prices differ.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {panels.map((panel) => (
            <li key={panel.id} className="rounded-lg border border-line bg-paper p-3 text-sm">
              <h3 className="font-semibold text-ink">{PROVIDERS[panel.providerId].name} · {panelPriceLabel(panel)}</h3>
              {panel.requiredFeeUsd ? <p className="mt-1 text-ink-muted">Includes a ${panel.requiredFeeUsd} physician fee.</p> : null}
              <p className="mt-1 text-ink-soft">
                Also lists {markers.filter(m => m.count === 1 && panel.markers.includes(m.id)).map(m => markerName(m.id)).join(', ')}.
              </p>
              <p className="mt-1 text-ink-muted">Last checked <time dateTime={panel.lastVerified}>{panel.lastVerified}</time></p>
              <SellerLink panel={panel} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          {CONCERNS.find((item) => item.id === 'perimenopause')?.description} For guidance on when FSH testing may help, see the{' '}
          <Link to="/understand/womens-cycle-perimenopause-panels" className="text-brand-dark underline">cycle and menopause guide</Link>.
        </p>
        <Link to={`/compare?${comparison}#side-by-side`}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark">
          Open both panels side by side
        </Link>
      </div>
    </section>
  )
}

function SideBySide({
  panels,
  remove,
  activeConcern,
  region,
}: {
  region: string
  panels: Panel[]
  remove: (id: string) => void
  activeConcern?: (typeof CONCERNS)[number]
}) {
  const markers = coverage(panels)
  const shared = markers.filter(m => m.count === panels.length).map(m => m.id)
  const rows = [
    { label: 'Availability', render: (panel: Panel) => <Availability panel={panel} region={region} /> },
    { label: 'Regular price', render: (panel: Panel) => <Price panel={panel} /> },
    ...(activeConcern?.coreMarkers.length
      ? [
          {
            label: `Cost / relevant marker (${activeConcern.label})`,
            render: (panel: Panel) => {
              const analysis = analyzePanelForConcern(panel, activeConcern)
              return analysis.costPerRelevantMarker !== null
                ? `$${analysis.costPerRelevantMarker} (${analysis.relevantCount} relevant)`
                : 'N/A'
            },
          },
          {
            label: `Missing for ${activeConcern.label}`,
            render: (panel: Panel) => {
              const analysis = analyzePanelForConcern(panel, activeConcern)
              return analysis.coreMissing.length > 0
                ? analysis.coreMissing.map(markerName).join(', ')
                : 'All core markers included'
            },
          },
        ]
      : []),
    { label: 'Collection', render: (panel: Panel) => panel.collection },
    { label: 'Turnaround', render: (panel: Panel) => panel.turnaround },
    {
      label: 'Assay disclosure',
      render: (panel: Panel) => {
        const assay = assessAssay(panel)
        return (
          <>
            <AssayBadge tier={assay.tier} label={assay.label} />
            {assay.caveats[0] && <p className="mt-1 text-ink-muted">{assay.caveats[0]}</p>}
          </>
        )
      },
    },
    { label: 'Last checked', render: (panel: Panel) => <time dateTime={panel.lastVerified}>{panel.lastVerified}</time> },
    {
      label: 'Markers listed for this panel only',
      render: (panel: Panel) => panel.markers.filter((marker) => !shared.includes(marker)).map(markerName).join(', ') || 'None shown',
    },
    {
      label: 'Seller listing',
      render: (panel: Panel) => <SellerLink panel={panel} />,
    },
  ]

  return (
    <section id="side-by-side" aria-labelledby="comparison-heading" className="mb-8 scroll-mt-24">
      <h2 id="comparison-heading" className="mb-3 font-serif text-2xl font-semibold text-ink">Side-by-side comparison</h2>
      <p className="mb-4 text-sm text-ink-soft">
        <strong>{panels.length === 2 ? 'Markers listed for both:' : 'Listed by all ' + panels.length + ' panels:'}</strong> {shared.map(markerName).join(', ') || 'None shown'}
      </p>
      <p className="mb-3 max-w-reading text-sm text-ink-muted">
        Scroll across to compare. Green cells show markers listed by every panel. A missing entry can mean the seller’s list is incomplete.
        Methods appear where documented.{' '}
        {activeConcern?.coreMarkers.length
          ? 'Cost per relevant marker divides the confirmed total by the number of core and supporting markers for this concern, rounded to the nearest dollar.'
          : 'Choose a concern with defined core markers to see cost per relevant marker.'}
      </p>
      <div tabIndex={0} role="region" aria-label="Scrollable panel comparison" className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table aria-labelledby="comparison-heading" className={`w-full table-fixed wrap-break-word text-left text-sm ${panels.length === 4 ? 'min-w-[58rem]' : panels.length === 3 ? 'min-w-[46rem]' : 'min-w-[34rem]'}`}>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 w-36 bg-paper p-2 align-top sm:w-44 sm:p-4">Detail</th>
              {panels.map((panel) => (
                <th key={panel.id} scope="col" className="p-2 align-top sm:p-4">
                  <span className="block text-ink">{panel.name}</span>
                  <span className="block font-normal text-ink-muted">{PROVIDERS[panel.providerId].name}</span>
                  <button type="button" onClick={() => remove(panel.id)}
                    aria-label={`Remove ${panel.name} by ${PROVIDERS[panel.providerId].name} from comparison`}
                    className="mt-1 min-h-10 font-medium text-brand-dark underline">
                    Remove
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, render }) => (
              <tr key={label} className="border-t border-line">
                <th scope="row" className="sticky left-0 bg-paper p-2 align-top text-ink sm:p-4">{label}</th>
                {panels.map((panel) => (
                  <td key={panel.id} className="p-2 align-top text-ink-soft sm:p-4">{render(panel)}</td>
                ))}
              </tr>
            ))}
            {markers.map(({ id, count }) => (
              <tr key={id} className="border-t border-line">
                <th scope="row" className="sticky left-0 bg-paper p-3">
                  <Link className="text-brand-dark underline" to={atlasPath(id)}>{markerName(id)}</Link>
                  <span className="block text-xs font-normal text-ink-muted">{count} of {panels.length}</span>
                </th>
                {panels.map(panel => (
                  <td key={panel.id} className={`p-3 ${count === panels.length ? 'bg-clinical-wash text-clinical-dark' : panel.markers.includes(id) ? 'font-medium' : 'text-ink-muted'}`}>
                    {method(panel, id)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function Compare() {
  const [params, setParams] = useSearchParams()
  const selected = selectedPanels(params, PANELS)
  const [region, setRegion] = useState('')
  const [travel, setTravel] = useState(false)

  function togglePanel(id: string) {
    const ids = selected.map((panel) => panel.id)
    const next = ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id].slice(0, limit)
    const updated = new URLSearchParams(params)
    updated.delete('panel')
    next.forEach((value) => updated.append('panel', value))
    setParams(updated, { preventScrollReset: true })
  }

  const activeConcern = CONCERNS.find(({ id }) => id === params.get('concern'))
  const concern = activeConcern?.id ?? 'all'
  const collectionParam = params.get('collection')
  const assayParam = params.get('assay')
  const collection =
    collectionParam === 'lab' || collectionParam === 'finger-stick' || collectionParam === 'saliva'
      ? collectionParam
      : 'all'
  const assay =
    assayParam === 'reference' ||
    assayParam === 'calculated-free-t' ||
    assayParam === 'disclosed' ||
    assayParam === 'undisclosed'
      ? assayParam
      : 'all'

  function setFilter(key: string, value: string) {
    const updated = new URLSearchParams(params)
    if (value === 'all') updated.delete(key)
    else updated.set(key, value)
    setParams(updated, { preventScrollReset: true })
  }

  useSeo({
    title: 'Compare hormone panels & prices',
    description:
      'Compare direct-to-consumer hormone panels by markers, collection method, assay disclosure, and total price with required fees.',
    path: '/compare',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is the difference between calculated and direct free testosterone?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Calculated free testosterone uses total testosterone, SHBG, and albumin and correlates well with reference equilibrium dialysis. Direct/analog free testosterone immunoassays are widely considered unreliable.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do listed prices include required physician or draw fees?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Totals include confirmed required testing fees. When a fee is unconfirmed, we mark the total unknown, label the list price and omit cost-per-marker estimates.',
          },
        },
      ],
    },
  })

  const rows = PANELS.filter((p) => {
    const status = availability(p, region)
    if (region && (status === 'excluded' || status === 'discontinued' || status === 'out' || (status === 'travel' && !travel))) return false
    if (!panelMatchesConcern(p, concern)) return false
    if (collection === 'lab' && !p.collection.includes('lab')) return false
    if (collection === 'finger-stick' && !p.collection.includes('finger-stick')) return false
    if (collection === 'saliva' && !p.collection.includes('saliva')) return false
    if (assay !== 'all') {
      const tier = assessAssay(p).tier
      if (assay === 'reference' && tier !== 'reference') return false
      if (assay === 'calculated-free-t' && p.assay?.freeT !== 'calculated') return false
      if (assay === 'disclosed' && tier === 'undisclosed') return false
      if (assay === 'undisclosed' && tier !== 'undisclosed') return false
    }
    return true
  })

  const filtersActive = !!region || concern !== 'all' || collection !== 'all' || assay !== 'all'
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

      <a href="#panel-filters" className="mb-5 inline-flex min-h-11 items-center font-semibold text-brand-dark underline underline-offset-4">
        Browse all panel filters
      </a>

      <Link to="/markers" className="ml-4 inline-flex min-h-11 items-center font-semibold text-brand-dark underline">Biomarker atlas</Link>

      {!region && <PerimenopauseComparison />}

      <div id="panel-filters" className="mb-6 flex scroll-mt-24 flex-wrap gap-4">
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
            <option value="lab">Lab blood draw</option>
            <option value="finger-stick">At-home finger-stick</option>
            <option value="saliva">Includes saliva</option>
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
            <option value="reference">Reference-grade (LC/MS)</option>
            <option value="calculated-free-t">Calculated free T</option>
            <option value="disclosed">Discloses its methods</option>
            <option value="undisclosed">Methods not disclosed</option>
          </select>
        </label>
        <label className="w-full text-sm sm:w-auto">
          <span className="mb-1 block font-medium text-ink">State or territory</span>
          <select value={region} onChange={e => { setRegion(e.target.value); setTravel(false) }}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2">
            <option value="">All locations</option>
            {regions.map(code => <option key={code}>{code}</option>)}
          </select>
        </label>
        {region && (
          <div className="w-full text-sm text-ink-soft">
            <label className="flex min-h-11 items-center gap-2">
              <input type="checkbox" checked={travel} onChange={e => setTravel(e.target.checked)} />
              Include tests that require travel for collection
            </label>
            Known exclusions and unavailable kits are hidden from results. Existing selections stay visible for comparison.
            Confirm local access before ordering.
          </div>
        )}
        {filtersActive && (
          <button
            onClick={() => {
              setRegion('')
              setTravel(false)
              setParams(new URLSearchParams(selected.map(({ id }) => ['panel', id])), { preventScrollReset: true })
            }}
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
          <Link to="/methodology#assay" className="text-brand-dark underline">
            How assay quality is assessed
          </Link>
        </p>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-brand-wash p-4">
        <p role="status" className="text-sm text-ink-soft">
          {selected.length === 0 && 'Select two to four panels to compare them side by side.'}
          {selected.length === 1 && <><strong>{selected[0].name}</strong> selected. Choose one more.</>}
          {selected.length >= 2 && `${selected.length} of ${limit} panels selected.`}
          {selected.length === limit && ' Remove one to compare another.'}
        </p>
        {selected.length === 1 && (
          <button type="button" onClick={() => togglePanel(selected[0].id)} className="min-h-10 text-sm font-medium text-brand-dark underline">
            Clear selection
          </button>
        )}
        {selected.length >= 2 && (
          <div className="flex flex-wrap items-center gap-3">
            <a href="#side-by-side" className="py-2 text-sm font-semibold text-brand-dark underline">
              View comparison
            </a>
            <ShareComparison key={selected.map(p => p.id).join(',')} panels={selected} />
          </div>
        )}
      </div>
      {selected.length >= 2 && (
        <SideBySide region={region} panels={selected} remove={togglePanel} activeConcern={activeConcern} />
      )}

      <p className="mb-3 text-sm text-ink-muted" role="status">
        {rows.length === 1 ? '1 panel' : `${rows.length} panels`} · Totals include confirmed required fees. List prices with unconfirmed fees are labeled.
        Check the seller for promotions and optional services.
      </p>
      <ul className="grid gap-4 lg:grid-cols-2">
        {rows.map((p) => {
          const assessment = assessAssay(p)
          const isSelected = selected.some(({ id }) => id === p.id)
          const concernAnalysis = activeConcern?.coreMarkers.length ? analyzePanelForConcern(p, activeConcern) : null
          return (
            <li id={'listing-' + p.id} key={p.id} className="flex scroll-mt-24 min-w-0 flex-col rounded-2xl border border-line bg-card p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm text-ink-muted">{PROVIDERS[p.providerId].name} / {PROVIDERS[p.providerId].domain}</p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-ink">{p.name}</h2>
                </div>
                <AssayBadge tier={assessment.tier} label={assessment.label} />
              </div>
              <label className="mt-2 flex min-h-10 w-fit items-center gap-2 text-sm text-ink-soft has-disabled:text-ink-muted">
                <input type="checkbox" checked={isSelected} disabled={!isSelected && selected.length === limit}
                  aria-label={`Compare ${p.name} by ${PROVIDERS[p.providerId].name}`}
                  onChange={() => togglePanel(p.id)} className="h-4 w-4 accent-brand" />
                Compare this panel
              </label>
              <dl className="mt-4 grid grid-cols-2 gap-4 rounded-lg bg-paper p-3 text-sm">
                <div>
                  <dt className="text-ink-muted">Regular price</dt>
                  <dd><Price panel={p} /></dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Collection</dt>
                  <dd className="font-medium text-ink">{p.collection}</dd>
                  <dt className="mt-2 text-ink-muted">Last checked</dt>
                  <dd><time dateTime={p.lastVerified}>{p.lastVerified}</time></dd>
                </div>
              </dl>
              <p className="mt-2 text-sm text-ink-muted"><Availability panel={p} region={region} /></p>
              <PriceHistory panel={p} />
              {concernAnalysis && activeConcern && (
                <div className="mt-3 rounded-lg border border-line bg-paper p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {concernAnalysis.coreHave.length}/{activeConcern.coreMarkers.length} core markers
                    </span>
                    {concernAnalysis.costPerRelevantMarker !== null && (
                      <span className="rounded-full bg-brand-wash px-2.5 py-0.5 text-xs font-semibold text-brand-dark">
                        ${concernAnalysis.costPerRelevantMarker} / relevant marker
                      </span>
                    )}
                  </div>
                  {concernAnalysis.coreMissing.length > 0 ? (
                    <p className="mt-1.5 text-ink-soft">
                      <span className="font-medium text-ink">Missing for {activeConcern.label}:</span>{' '}
                      {concernAnalysis.coreMissing.map(markerName).join(', ')}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-ink-soft">Covers all core markers for {activeConcern.label}.</p>
                  )}
                </div>
              )}
              <h3 className="mt-4 text-sm font-semibold text-ink">Markers covered here</h3>
              {mappedMarkerSummary(p) && (
                <p className="mt-1 text-sm text-ink-muted">{mappedMarkerSummary(p)}</p>
              )}
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {p.markers.map((marker) => (
                  <li key={marker} className="rounded-sm border border-line px-2 py-1 text-sm text-ink-soft">
                    <Link to={atlasPath(marker)} className="text-brand-dark hover:underline">{markerName(marker)}</Link>
                  </li>
                ))}
              </ul>
              <details className="my-4 text-sm text-ink-soft">
                <summary className="cursor-pointer font-medium text-brand-dark">Assay, turnaround and lab details</summary>
                <div className="mt-3 space-y-2">
                  <AssayBadge tier={assessment.tier} label={assessment.label} />
                  {[...assessment.strengths, ...assessment.notes, ...assessment.caveats].map(line => <p key={line}>{line}</p>)}
                  <p>{p.turnaround}</p>
                  <p>{p.cliaLab ? 'CLIA lab' : 'CLIA unconfirmed'} · {p.physicianReview ? 'Physician review' : 'No physician review'} · HSA/FSA {p.hsaFsaEligible}</p>
                </div>
              </details>
              <div className="mt-auto border-t border-line pt-3">
                <SellerLink panel={p} />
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
        <Link to="/understand/mens-t-vs-broader-panel" className="text-brand-dark underline">
          Why assay method matters →
        </Link>
      </p>

      <div className="mt-8">
        <AffiliateDisclosure />
      </div>
    </Page>
  )
}
