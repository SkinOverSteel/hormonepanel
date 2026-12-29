import { useState } from 'react'
import type { Panel } from '../data/types'
import { availability } from '../../data/availability'
import { historyFor } from '../../data/priceHistory'
import { sharePath } from '../lib/comparison'

export function Availability({ panel, region }: { panel: Panel; region: string }) {
  const status = availability(panel, region)
  if (status === 'excluded') return <strong className="text-clay-dark">Excluded in {region}</strong>
  if (status === 'out') return <strong className="text-clay-dark">Out of stock at last check</strong>
  if (status === 'discontinued') return <strong>Discontinued</strong>
  if (status === 'travel') return <strong>Travel required from {region}</strong>
  return <span>{region ? 'No recorded restriction in ' + region + '. ' : ''}Confirm availability with seller.</span>
}

export function ShareComparison({ panels }: { panels: Panel[] }) {
  const [result, setResult] = useState('')
  async function copy() {
    const url = window.location.origin + sharePath(panels)
    try {
      await navigator.clipboard.writeText(url)
      setResult('Copied panel link')
    } catch {
      setResult(url)
    }
  }
  return (
    <div className="min-w-0 text-sm">
      <button type="button" onClick={copy} className="min-h-11 rounded-lg border border-line bg-surface px-3 font-medium text-ink-soft">
        Copy comparison link
      </button>
      <p className="mt-1 text-xs text-ink-muted">Only panel IDs are shared. Filters are omitted.</p>
      <div role="status">
        {result.startsWith('http')
          ? <input aria-label="Copy this comparison URL" className="w-full border bg-surface p-2" readOnly value={result} onFocus={e => e.target.select()} />
          : result}
      </div>
    </div>
  )
}

const usd = (price: number | null) => price === null ? 'Unknown' : '$' + price.toFixed(2)

export function PriceHistory({ panel }: { panel: Panel }) {
  const history = historyFor(panel.id)
  const max = Math.max(1, ...history.map(item => item.price ?? 0))
  return (
    <details className="my-2 text-sm text-ink-soft">
      <summary className="cursor-pointer py-2 font-medium text-brand-dark">Price history &amp; required fees</summary>
      <div className="rounded-lg border border-line bg-surface p-3">
        <p className="mb-3 text-xs text-ink-muted">Regular list prices in USD, before fees. Each bar represents one seller check.</p>
        <ol className="space-y-3">
          {history.map(({ date, price, fee, feeDate }) => (
            <li key={date + feeDate} className="tabular-nums">
              <div className="flex flex-wrap justify-between gap-1"><time>{date}</time><strong>{usd(price)}</strong></div>
              {price !== null && <svg aria-hidden="true" className="my-1 h-1.5 w-full rounded bg-paper">
                <rect height="100%" width={100 * price / max + '%'} className="fill-brand" />
              </svg>}
              <p className="text-xs">Required fee {usd(fee)}{feeDate && ' · checked ' + feeDate}</p>
            </li>
          ))}
        </ol>
        {history.length === 1 && <p className="mt-2 text-xs">First observation. No price trend yet.</p>}
        <p className="mt-3 border-t border-line pt-2 text-xs">{panel.feeNote}</p>
      </div>
    </details>
  )
}
