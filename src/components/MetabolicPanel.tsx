import { Link } from 'react-router-dom'
import type { MetabolicPanel as PanelDef } from '../data/metabolicPanels'
import { MARKERS_BY_ID } from '../data/markers'
import { Card } from './ui'
import { GradeBadge } from './GradeBadge'

/**
 * Renders one GLP-1-era metabolic panel as a self-contained card: its purpose,
 * an evidence grade for the grouping, the markers it contains (each with its own
 * grade and plain-language "measures" line), and an always-visible limits note.
 * Reusable across the Metabolic page and anywhere a single panel is referenced.
 */
export function MetabolicPanelCard({ panel }: { panel: PanelDef }) {
  const markers = panel.markers.map((id) => MARKERS_BY_ID[id]).filter(Boolean)

  return (
    <Card as="article" className="flex flex-col">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-serif text-xl font-semibold text-ink">{panel.name}</h3>
        <GradeBadge grade={panel.grade} />
      </div>
      <p className="text-ink-soft">{panel.purpose}</p>
      <p className="mt-2 text-sm text-ink-muted">{panel.context}</p>

      <ul className="mt-4 divide-y divide-line border-t border-line">
        {markers.map((m) => (
          <li key={m.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Link
                  to={`/understand#marker-${m.id}`}
                  className="font-medium text-ink hover:text-brand-dark"
                >
                  {m.name}
                </Link>
                <span className="text-xs text-ink-muted">{m.short}</span>
              </div>
              <p className="mt-0.5 text-sm text-ink-soft">{m.measures}</p>
              {m.typicalRange && (
                <p className="mt-0.5 text-xs text-ink-muted">Typical: {m.typicalRange}</p>
              )}
            </div>
            {m.grade && <GradeBadge grade={m.grade} withLabel={false} />}
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-lg border border-clay-light bg-clay-wash px-3 py-2 text-sm text-clay-dark">
        <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wide opacity-80">
          What it doesn&apos;t tell you
        </span>
        {panel.limits}
      </div>
    </Card>
  )
}
