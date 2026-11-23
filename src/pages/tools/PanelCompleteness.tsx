import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Callout, Card } from '../../components/ui'
import { MedicalDisclaimer } from '../../components/Disclosure'
import { GradeBadge } from '../../components/GradeBadge'
import { MARKERS, MARKERS_BY_ID } from '../../data/markers'
import { CONCERNS, CONCERNS_BY_ID } from '../../data/concerns'
import { useSeo } from '../../lib/seo'

export function PanelCompleteness() {
  const [concernId, setConcernId] = useState(CONCERNS[0].id)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  useSeo({
    title: 'Panel completeness checker',
    description:
      'Pick your concern and tick a panel’s markers to see what’s covered, what’s missing, and where a panel is padded with low-yield tests. Opinionated and documented, never a verdict on a product.',
    path: '/tools/panel-completeness',
  })

  const concern = CONCERNS_BY_ID[concernId]

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const analysis = useMemo(() => {
    const coreHave = concern.coreMarkers.filter((m) => selected.has(m))
    const coreMissing = concern.coreMarkers.filter((m) => !selected.has(m))
    const supportHave = concern.supportingMarkers.filter((m) => selected.has(m))
    const extras = Array.from(selected).filter(
      (m) => !concern.coreMarkers.includes(m) && !concern.supportingMarkers.includes(m),
    )
    const coverage = concern.coreMarkers.length
      ? Math.round((coreHave.length / concern.coreMarkers.length) * 100)
      : 0
    return { coreHave, coreMissing, supportHave, extras, coverage }
  }, [concern, selected])

  const relevantMarkers = MARKERS.filter(
    (m) => concern.sex === 'any' || m.relevantFor === 'any' || m.relevantFor === concern.sex,
  )

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-4xl">
        <Link to="/tools" className="text-sm font-medium text-brand-dark hover:underline">
          ← Tools
        </Link>
        <h1 className="mt-4 text-3xl font-semibold text-ink md:text-4xl">Panel completeness checker</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          Pick your concern and tick the markers a panel includes. We&apos;ll show what&apos;s covered,
          what&apos;s missing for that concern, and where a panel is padded with markers that rarely
          change the answer.
        </p>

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
                className="w-full rounded-lg border border-line bg-surface px-3 py-2"
              >
                {CONCERNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-2 text-sm text-ink-muted">{concern.description}</p>

            <div className="mt-5">
              <p className="mb-2 text-sm font-medium text-ink">Markers in the panel</p>
              <div className="max-h-[22rem] space-y-1.5 overflow-y-auto rounded-lg border border-line bg-surface p-3">
                {relevantMarkers.map((m) => {
                  const role = concern.coreMarkers.includes(m.id)
                    ? 'core'
                    : concern.supportingMarkers.includes(m.id)
                      ? 'supporting'
                      : 'other'
                  return (
                    <label
                      key={m.id}
                      className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-paper"
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(m.id)}
                        onChange={() => toggle(m.id)}
                        className="h-4 w-4 accent-brand"
                      />
                      <span className="flex-1 text-ink-soft">{m.name}</span>
                      {role === 'core' && (
                        <span className="rounded bg-brand-wash px-1.5 py-0.5 text-[0.65rem] font-medium uppercase text-brand-dark">
                          core
                        </span>
                      )}
                      {role === 'supporting' && (
                        <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[0.65rem] font-medium uppercase text-sky-700">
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
            <div className="flex items-center justify-between">
              <p className="font-serif text-lg font-semibold text-ink">Coverage for this concern</p>
              <span className="font-serif text-2xl font-semibold text-brand-dark">
                {analysis.coverage}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{ width: `${analysis.coverage}%` }}
              />
            </div>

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
    bad: 'text-rose-600',
    ok: 'text-sky-600',
    note: 'text-amber-600',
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
                {m && <GradeBadge grade={m.grade} withLabel={false} />}
              </li>
            )
          })}
        </ul>
      )}
      {note && <p className="mt-1.5 text-xs text-ink-muted">{note}</p>}
    </div>
  )
}
