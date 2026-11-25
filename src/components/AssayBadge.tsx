import type { AssayTier } from '../lib/assay'

const STYLES: Record<AssayTier, string> = {
  reference: 'bg-clinical-wash text-clinical-dark border-botanical',
  mixed: 'bg-plum-wash text-plum-dark border-plum-light',
  standard: 'bg-clay-wash text-clay-dark border-clay-light',
  undisclosed: 'bg-paper text-ink-muted border-line',
}

export function AssayBadge({ tier, label }: { tier: AssayTier; label: string }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[tier]}`}
    >
      <span aria-hidden className="text-sm leading-none">
        {tier === 'reference' ? '◆' : tier === 'mixed' ? '◈' : tier === 'standard' ? '◇' : '○'}
      </span>
      {label}
    </span>
  )
}
