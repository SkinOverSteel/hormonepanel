import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import {
  HOME_PANEL_FILTERS,
  HOME_PANELS,
  type HomePanelCategory,
  type HomePanelPreview,
} from '../data/homepage'
import { freshnessBadge } from '../lib/freshness'

function PriceCell({ panel }: { panel: HomePanelPreview }) {
  const feeHint =
    panel.requiredFeeUsd && panel.requiredFeeUsd > 0
      ? `Listed total includes a $${panel.requiredFeeUsd} required fee.`
      : panel.priceNote
  return (
    <div>
      <p className="font-semibold text-ink" title={feeHint}>
        {panel.totalUsd == null ? 'Total unknown' : `$${panel.totalUsd}`}
      </p>
      <p className="text-xs text-ink-muted">{panel.priceNote}</p>
    </div>
  )
}

function Freshness({ lastChecked }: { lastChecked: string }) {
  const badge = freshnessBadge(lastChecked)
  const tone =
    badge.tone === 'fresh'
      ? 'border-clinical-dark/30 bg-clinical-wash text-clinical-dark'
      : 'border-clay bg-clay-wash text-clay-dark'
  return (
    <p className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${tone}`}>
      <time dateTime={lastChecked}>{badge.label}</time>
    </p>
  )
}

function MarkerChips({ panel }: { panel: HomePanelPreview }) {
  const shown = panel.markerLabels.slice(0, 3)
  const extra = panel.markerLabels.length - shown.length
  return (
    <div>
      <p className="text-xs font-medium text-ink-muted">{panel.markerCountLabel}</p>
      <ul className="mt-1 flex flex-wrap gap-1">
        {shown.map((label) => (
          <li key={label} className="rounded-full border border-line bg-paper px-2 py-0.5 text-xs text-ink">
            {label}
          </li>
        ))}
        {extra > 0 && (
          <li className="rounded-full border border-line bg-paper px-2 py-0.5 text-xs text-ink-muted">
            +{extra} more
          </li>
        )}
      </ul>
    </div>
  )
}

function ListingLink({ panel }: { panel: HomePanelPreview }) {
  const label = panel.affiliate ? 'Referral link' : 'Seller listing'
  return (
    <a
      href={panel.listingUrl}
      target="_blank"
      rel={panel.affiliate ? 'noopener noreferrer nofollow sponsored' : 'noopener noreferrer'}
      className="font-semibold text-brand-dark underline underline-offset-4"
      aria-label={`${label} for ${panel.provider} ${panel.name}`}
      onClick={() =>
        track('Homepage listing click', { provider: panel.provider, affiliate: panel.affiliate })
      }
    >
      {label}
    </a>
  )
}

export function PanelComparisonPreview() {
  const [filter, setFilter] = useState<'all' | HomePanelCategory>('all')
  const rows = useMemo(
    () => (filter === 'all' ? HOME_PANELS : HOME_PANELS.filter((panel) => panel.categories.includes(filter))),
    [filter],
  )

  return (
    <section className="mt-12" aria-labelledby="panel-preview-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="panel-preview-heading" className="text-2xl font-semibold text-ink">
            Compare a few panels
          </h2>
          <p className="mt-1 max-w-reading text-sm text-ink-soft">
            Totals include required fees when we can confirm them. Freshness is counted from the last check date.
          </p>
        </div>
        <Link to="/compare" className="text-sm font-semibold text-brand-dark underline underline-offset-4">
          Open the full comparison
        </Link>
      </div>

      <div role="group" aria-label="Filter panels by category" className="mb-4 flex flex-wrap gap-2">
        {HOME_PANEL_FILTERS.map(({ id, label }) => {
          const pressed = filter === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={pressed}
              onClick={() => setFilter(id)}
              className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${
                pressed
                  ? 'border-clinical-dark bg-clinical-dark text-white'
                  : 'border-control bg-surface text-ink hover:bg-card'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="grid gap-3 md:hidden">
        {rows.map((panel) => (
          <article key={panel.id} className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-xs font-medium text-ink-muted">{panel.provider}</p>
            <h3 className="font-serif text-lg font-semibold text-ink">{panel.name}</h3>
            <dl className="mt-3 grid gap-3 text-sm">
              <div>
                <dt className="text-ink-muted">Collection</dt>
                <dd className="text-ink">{panel.collection}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Markers</dt>
                <dd className="mt-1"><MarkerChips panel={panel} /></dd>
              </div>
              <div>
                <dt className="text-ink-muted">Listed total</dt>
                <dd><PriceCell panel={panel} /></dd>
              </div>
              <div>
                <dt className="text-ink-muted">Freshness</dt>
                <dd className="mt-1"><Freshness lastChecked={panel.lastChecked} /></dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              <ListingLink panel={panel} />
              <Link
                to={`/compare?panel=${panel.id}`}
                className="font-semibold text-brand-dark underline underline-offset-4"
              >
                Compare
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="relative hidden overflow-x-auto rounded-2xl border border-line bg-surface md:block">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">
            Homepage panel comparison with collection method, markers, listed total, and last check date
          </caption>
          <thead className="border-b border-line bg-card text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Provider and panel</th>
              <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Collection</th>
              <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Markers</th>
              <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Listed total</th>
              <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Freshness</th>
              <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((panel) => (
              <tr key={panel.id} className="border-b border-line last:border-b-0">
                <th scope="row" className="px-3 py-3 align-top font-semibold text-ink sm:px-4">
                  <span className="block text-xs font-medium text-ink-muted">{panel.provider}</span>
                  {panel.name}
                </th>
                <td className="px-3 py-3 align-top text-ink-soft sm:px-4">{panel.collection}</td>
                <td className="px-3 py-3 align-top sm:px-4">
                  <MarkerChips panel={panel} />
                </td>
                <td className="px-3 py-3 align-top sm:px-4">
                  <PriceCell panel={panel} />
                </td>
                <td className="px-3 py-3 align-top sm:px-4">
                  <Freshness lastChecked={panel.lastChecked} />
                </td>
                <td className="px-3 py-3 align-top sm:px-4">
                  <div className="flex flex-col items-start gap-2">
                    <ListingLink panel={panel} />
                    <Link
                      to={`/compare?panel=${panel.id}`}
                      className="font-semibold text-brand-dark underline underline-offset-4"
                    >
                      Compare
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (
        <p className="mt-3 text-sm text-ink-soft">No panels match that filter.</p>
      )}
    </section>
  )
}
