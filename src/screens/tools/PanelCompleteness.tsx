import { PROVIDERS } from '../../data/providers'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Callout, Card } from '../../components/ui'
import { MedicalDisclaimer } from '../../components/Disclosure'
import { PrivacyNote } from '../../components/ToolFields'
import { GradeBadge } from '../../components/GradeBadge'
import { MARKERS, MARKERS_BY_ID } from '../../data/markers'
import { CONCERNS, CONCERNS_BY_ID } from '../../data/concerns'
import { PANELS } from '../../data/panels'
import { analyzeCompleteness, analyzePanelForConcern } from '../../lib/completeness'
import { panelPriceLabel } from '../../lib/panelPrice'
import { useSeo } from '../../lib/seo'

export function PanelCompleteness() {
  const [concernId, setConcernId] = useState(CONCERNS[0].id)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [panelId, setPanelId] = useState<string>('')

  useSeo({
    title: 'Panel completeness checker',
    description:
      'Pick your concern and tick a panel’s markers to see what’s covered, what’s missing, and where a panel is padded with low-yield tests. Opinionated and documented, never a verdict on a product.',
    path: '/tools/panel-completeness',
  })

  const concern = CONCERNS_BY_ID[concernId]
  const selectedPanel = PANELS.find((p) => p.id === panelId)

  const toggle = (id: string) => {
    setPanelId('')
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const analysis = useMemo(() => analyzeCompleteness(concern, selected), [concern, selected])
  const panelAnalysis = useMemo(
    () => (selectedPanel ? analyzePanelForConcern(selectedPanel, concern) : null),
    [selectedPanel, concern],
  )

  const relevantMarkers = MARKERS.filter(
    (m) => concern.sex === 'any' || m.relevantFor === 'any' || m.relevantFor === concern.sex,
  )

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-4xl">
        <Link to="/tools" className="text-sm font-medium text-brand-dark hover:underline print:hidden">
          ← Tools
        </Link>
        <h1 className="mt-4 text-3xl font-semibold text-ink md:text-4xl">Panel completeness checker</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          Pick your concern and tick the markers a panel includes. We&apos;ll show what&apos;s covered,
          what&apos;s missing for that concern, and where a panel is padded with markers that rarely
          change the answer.
        </p>

        <PrivacyNote />

        <Callout tone="key">
          "Complete" here is opinionated and documented, not a clinical standard — it reflects a
          sensible marker set for each concern. It is a prompt for questions, never a verdict on a
          specific product.{' '}
          <Link to="/methodology" className="underline">
            See how we define core vs. supporting
          </Link>
          .
        </Callout>

        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_1.2fr]">
          <div>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">Your concern</span>
              <select
                value={concernId}
                onChange={(e) => {
                  setConcernId(e.target.value)
                }}
                className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-base"
              >
                {CONCERNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-2 text-sm text-ink-muted">{concern.description}</p>

            <label className="mt-4 block text-sm">
              <span className="mb-1 block font-medium text-ink">Pre-fill from a listed panel (optional)</span>
              <select
                value={panelId}
                onChange={(e) => {
                  const nextId = e.target.value
                  setPanelId(nextId)
                  const found = PANELS.find((p) => p.id === nextId)
                  setSelected(found ? new Set(found.markers) : new Set())
                }}
                className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-base"
              >
                <option value="">Custom marker selection</option>
                {PANELS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {PROVIDERS[p.providerId].name} — {p.name} ({panelPriceLabel(p)})
                  </option>
                ))}
              </select>
            </label>

            <div className="mt-5">
              <p id="panel-markers" className="mb-2 text-sm font-medium text-ink">Markers in the panel</p>
              <div role="group" aria-labelledby="panel-markers" className="max-h-88 overflow-y-auto rounded-lg print:max-h-none border border-line bg-surface p-3">
                {relevantMarkers.map((m) => {
                  const role = concern.coreMarkers.includes(m.id)
                    ? 'core'
                    : concern.supportingMarkers.includes(m.id)
                      ? 'supporting'
                      : 'other'
                  return (
                    <label
                      key={m.id}
                      className="flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-1 py-1 text-sm print:min-h-0 hover:bg-paper"
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(m.id)}
                        onChange={() => toggle(m.id)}
                        className="h-4 w-4 accent-brand"
                      />
                      <span className="flex-1 text-ink-soft">{m.name}</span>
                      {role === 'core' && (
                        <span className="rounded-sm bg-brand-wash px-1.5 py-0.5 text-[0.65rem]/5 font-medium uppercase text-brand-dark">
                          core
                        </span>
                      )}
                      {role === 'supporting' && (
                        <span className="rounded-sm bg-plum-wash px-1.5 py-0.5 text-[0.65rem]/5 font-medium uppercase text-plum-dark">
                          support
                        </span>
                      )}
                    </label>
                  )
                })}
              </div>
            </div>
          </div>

          <Card>
            {concern.coreMarkers.length === 0 ? (
              <div>
                <h2 className="font-serif text-lg font-semibold text-ink">Routine panel scoring does not apply</h2>
                <p className="mt-2 text-sm">You can still take the markers you selected to your worksheet.</p>
                <Link className="text-sm text-brand-dark underline" to="/understand/womens-cycle-perimenopause-panels">
                  When hormone testing can help during the menopause transition
                </Link>
              </div>
            ) : (
              <>
                <div role="status" className="flex items-center justify-between">
                  <p className="font-serif text-lg font-semibold text-ink">Coverage for this concern</p>
                  <span className="font-serif text-2xl font-semibold text-brand-dark">
                    {analysis.coverage}%
                  </span>
                </div>
                {selectedPanel && panelAnalysis && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper px-3 py-2 text-sm">
                    <span className="text-ink-soft">
                      {PROVIDERS[selectedPanel.providerId].name} · {panelPriceLabel(selectedPanel)}
                    </span>
                    {panelAnalysis.costPerRelevantMarker !== null ? (
                      <span className="rounded-full bg-brand-wash px-2.5 py-0.5 text-xs font-semibold text-brand-dark">
                        ${panelAnalysis.costPerRelevantMarker} / relevant marker ({panelAnalysis.relevantCount} relevant)
                      </span>
                    ) : (
                      <span className="text-xs text-ink-muted">Cost/marker unavailable</span>
                    )}
                  </div>
                )}
                <progress
                  aria-label="Coverage for this concern"
                  className="coverage-progress mt-2 block h-2 w-full overflow-hidden rounded-full"
                  value={analysis.coverage}
                  max={100}
                />

                <ResultList
                  title="Core markers covered"
                  empty="None yet — tick the markers your panel includes."
                  ids={analysis.coreHave}
                  tone="good"
                />
                <ResultList
                  title="Core markers missing"
                  empty="Nothing missing. This panel covers the core set."
                  ids={analysis.coreMissing}
                  tone="bad"
                />
                {analysis.supportHave.length > 0 && (
                  <ResultList title="Helpful supporting markers included" ids={analysis.supportHave} tone="ok" />
                )}
                {analysis.extras.length > 0 && (
                  <ResultList
                    title="Extra markers (outside this concern)"
                    ids={analysis.extras}
                    tone="note"
                    note="Not wrong — but for this concern they may be padding. Check they are not the reason for a higher price."
                  />
                )}
              </>
            )}
            <div className="mt-6 border-t border-line pt-4 print:hidden">
              <Link
                to={`/tools/results-worksheet#${new URLSearchParams({
                  concern: concernId,
                  ...(analysis.coreMissing.length ? { missing: analysis.coreMissing.join(',') } : {}),
                  ...(selected.size ? { have: Array.from(selected).join(',') } : {}),
                }).toString()}`}
                className="inline-flex min-h-11 items-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Take this to your Results Worksheet →
              </Link>
              <p className="mt-1.5 text-xs text-ink-muted">
                Pre-fills your markers and clinician questions in your browser only.
              </p>
            </div>
          </Card>
        </div>

        <div className="mt-8">
          <MedicalDisclaimer />
        </div>
      </div>
    </Page>
  )
}

function ResultList({
  title,
  ids,
  tone,
  empty,
  note,
}: {
  title: string
  ids: string[]
  tone: 'good' | 'bad' | 'ok' | 'note'
  empty?: string
  note?: string
}) {
  const dot = {
    good: 'text-brand-dark',
    bad: 'text-garnet-dark',
    ok: 'text-plum-dark',
    note: 'text-clay-dark',
  }[tone]
  return (
    <div className="mt-5">
      <p className="text-sm font-medium text-ink">{title}</p>
      {ids.length === 0 ? (
        empty && <p className="mt-1 text-sm text-ink-muted">{empty}</p>
      ) : (
        <ul className="mt-1.5 space-y-1">
          {ids.map((id) => {
            const m = MARKERS_BY_ID[id]
            return (
              <li key={id} className="flex items-center gap-2 text-sm text-ink-soft">
                <span className={dot} aria-hidden>
                  ●
                </span>
                <span className="flex-1">{m?.name ?? id}</span>
                {m?.grade && <GradeBadge grade={m.grade} withLabel={false} />}
              </li>
            )
          })}
        </ul>
      )}
      {note && <p className="mt-1.5 text-xs text-ink-muted">{note}</p>}
    </div>
  )
}
