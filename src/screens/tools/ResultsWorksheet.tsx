import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Page, Callout } from '../../components/ui'
import { MedicalDisclaimer } from '../../components/Disclosure'
import { PrivacyNote, TOOL_BUTTON } from '../../components/ToolFields'
import { MARKERS, markerName } from '../../data/markers'
import { CONCERNS_BY_ID } from '../../data/concerns'
import { useSeo } from '../../lib/seo'

import {
  emptyWorksheetRow,
  formatWorksheetResult,
  OTHER_UNIT,
  parseWorksheetDraft,
  reportingUnits,
  WORKSHEET_STORAGE_KEY,
  type WorksheetRow,
} from '../../lib/worksheetStorage'

function loadDraft() {
  try {
    return parseWorksheetDraft(localStorage.getItem(WORKSHEET_STORAGE_KEY))
  } catch {
    return null
  }
}

export function ResultsWorksheet() {
  const { hash, search } = useLocation()
  // New handoffs keep selections in the fragment. Older query links still work.
  const params = useMemo(() => new URLSearchParams(hash.startsWith('#concern=') ? hash.slice(1) : search), [hash, search])
  const concernParam = params.get('concern') ?? ''
  const missingIds = useMemo(
    () => (params.get('missing') ?? '').split(',').filter(Boolean),
    [params],
  )
  const haveIds = useMemo(
    () => (params.get('have') ?? '').split(',').filter(Boolean),
    [params],
  )
  const activeConcern = concernParam ? CONCERNS_BY_ID[concernParam] : undefined

  const [initial] = useState(loadDraft)
  const [remember, setRemember] = useState(initial !== null)
  const [storageError, setStorageError] = useState('')
  const [rows, setRows] = useState<WorksheetRow[]>(() => {
    if (initial?.rows) return initial.rows
    if (haveIds.length > 0) return haveIds.map((markerId) => emptyWorksheetRow(markerId))
    return [emptyWorksheetRow('total-t')]
  })
  const [symptoms, setSymptoms] = useState(initial?.symptoms ?? '')
  const [goal, setGoal] = useState(initial?.goal ?? (activeConcern ? `Evaluate ${activeConcern.label.toLowerCase()}` : ''))
  const [when, setWhen] = useState(initial?.when ?? '')

  useSeo({
    title: 'Results interpretation worksheet',
    description:
      'Turn your hormone results and symptoms into a one-page summary to print or bring to a clinician. Your entries stay in the worksheet unless you choose to save a draft on this device.',
    path: '/tools/results-worksheet',
  })

  useEffect(() => {
    if (!remember) return
    try {
      localStorage.setItem(WORKSHEET_STORAGE_KEY, JSON.stringify({ rows, symptoms, goal, when }))
    } catch {
      // Reports a failure from the external store (localStorage); runs only when a save throws.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStorageError('Your browser could not save this draft.')
    }
  }, [remember, rows, symptoms, goal, when])

  useEffect(() => {
    function stopSavingRemovedDraft(event: StorageEvent) {
      if (event.newValue === null && (event.key === WORKSHEET_STORAGE_KEY || event.key === null)) {
        setRemember(false)
      }
    }
    window.addEventListener('storage', stopSavingRemovedDraft)
    return () => window.removeEventListener('storage', stopSavingRemovedDraft)
  }, [])

  function updateRemember(checked: boolean) {
    setStorageError('')
    if (!checked) {
      try {
        localStorage.removeItem(WORKSHEET_STORAGE_KEY)
      } catch {
        setStorageError('Your browser could not remove the saved draft.')
        return
      }
    }
    setRemember(checked)
  }

  const addRow = () => setRows((r) => [...r, emptyWorksheetRow('shbg')])
  const update = (i: number, patch: Partial<WorksheetRow>) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, ...patch } : row)))
  const addButton = useRef<HTMLButtonElement>(null)
  const remove = (i: number) => {
    setRows((r) => r.filter((_, j) => j !== i))
    addButton.current?.focus()
  }

  const filled = useMemo(() => rows.filter((r) => r.value.trim() !== ''), [rows])

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-3xl">
        <Link to="/tools" className="text-sm font-medium text-brand-dark hover:underline print:hidden">
          ← Tools
        </Link>
        <h1 className="mt-4 text-3xl font-semibold text-ink md:text-4xl">
          Results interpretation worksheet
        </h1>
        {(activeConcern || missingIds.length > 0) && (
          <div className="mt-5 rounded-xl border border-line bg-surface p-4 text-sm">
            <p className="font-semibold text-ink">
              Tailored questions for your clinician
              {activeConcern ? ` (${activeConcern.label})` : ''}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
              {missingIds.length > 0 && (
                <li>
                  Ask whether adding{' '}
                  <span className="font-medium text-ink">
                    {missingIds.map(markerName).join(', ')}
                  </span>{' '}
                  would help complete the picture.
                </li>
              )}
              {haveIds.includes('free-t') && (
                <li>Confirm whether free testosterone was calculated from SHBG + albumin or measured by direct immunoassay.</li>
              )}
              <li>Confirm whether collection timing (morning/fasting or cycle day) matched what these markers require.</li>
            </ul>
          </div>
        )}
        <p className="mt-4 text-lg leading-relaxed text-ink-soft print:hidden">
          Pull your numbers and symptoms into one page you can print or hand to a clinician. The point
          is a focused conversation — not a diagnosis you make yourself.
        </p>

        <PrivacyNote>
          Entries clear when you close or reload the page, unless you save a draft in this browser.
        </PrivacyNote>

        <div className="print:hidden">
          <Callout tone="key">
            <label className="flex min-h-11 items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => updateRemember(event.target.checked)}
                className="h-4 w-4 accent-brand"
                aria-describedby="worksheet-storage-note"
              />
              Save a draft in this browser
            </label>
            <p id="worksheet-storage-note" className="mt-1">
              A saved draft stays on this device. Turn saving off to remove the saved copy while you
              continue working. Anyone using this browser profile may be able to see a saved draft.
            </p>
            {storageError && <p role="status" className="mt-2 font-semibold">{storageError}</p>}
          </Callout>
        </div>

        <section className="mt-6 print:hidden">
          <h2 className="mb-2 font-serif text-lg font-semibold text-ink">1. Your results</h2>
          <p className="mb-3 text-sm text-ink-soft">
            Match the unit and reference range to your lab report. This worksheet does not convert
            units or decide whether a result is low, in range, or high.
          </p>
          <div className="space-y-3">
            {rows.map((row, i) => {
              const units = reportingUnits(row.markerId)
              return (
              <div key={i} className="rounded-xl border border-line bg-surface p-3">
                <div className="flex flex-wrap items-end gap-2">
                <label className="w-full min-w-0 text-sm sm:flex-1">
                  <span className="mb-1 block font-medium text-ink">Marker</span>
                  <select
                    value={row.markerId}
                    onChange={(e) => update(i, {
                      markerId: e.target.value,
                      unit: '',
                      unitOther: '',
                      unitNeedsConfirm: false,
                    })}
                    className="w-full min-w-0 min-h-11 rounded-lg border border-line bg-paper px-3 py-2 text-base sm:text-sm"
                  >
                    {MARKERS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="w-28 text-sm">
                  <span className="mb-1 block font-medium text-ink">Value</span>
                  <input
                    value={row.value}
                    onChange={(e) => update(i, { value: e.target.value })}
                    className="w-full min-h-11 rounded-lg border border-line bg-paper px-3 py-2 text-base sm:text-sm"
                  />
                </label>
                <label className="min-w-32 flex-1 text-sm">
                  <span className="mb-1 block font-medium text-ink">Unit</span>
                  <select
                    value={row.unitNeedsConfirm ? '' : row.unit}
                    onChange={(e) => update(i, { unit: e.target.value, unitNeedsConfirm: false })}
                    className="w-full min-h-11 rounded-lg border border-line bg-paper px-3 py-2 text-base sm:text-sm"
                  >
                    <option value="">Match your lab report</option>
                    {units.map((unit) => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                    <option value={OTHER_UNIT}>Other</option>
                  </select>
                </label>
                {row.unit === OTHER_UNIT && !row.unitNeedsConfirm && (
                  <label className="min-w-28 flex-1 text-sm">
                    <span className="mb-1 block font-medium text-ink">Other unit</span>
                    <input
                      value={row.unitOther}
                      onChange={(e) => update(i, { unitOther: e.target.value })}
                      className="w-full min-h-11 rounded-lg border border-line bg-paper px-3 py-2 text-base sm:text-sm"
                    />
                  </label>
                )}
                <label className="min-w-36 flex-1 text-sm">
                  <span className="mb-1 block font-medium text-ink">Lab reference range (optional)</span>
                  <input
                    value={row.range}
                    onChange={(e) => update(i, { range: e.target.value })}
                    className="w-full min-h-11 rounded-lg border border-line bg-paper px-3 py-2 text-base sm:text-sm"
                  />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block font-medium text-ink">Flag</span>
                  <select
                    value={row.flag}
                    onChange={(e) => update(i, { flag: e.target.value as WorksheetRow['flag'] })}
                    className="min-h-11 rounded-lg border border-line bg-paper px-2 py-2 text-base sm:text-sm"
                  >
                    <option value="">flag…</option>
                    <option value="low">Low</option>
                    <option value="ok">In range</option>
                    <option value="high">High</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="min-h-11 min-w-11 rounded-lg border border-line px-2 py-2 text-sm text-ink-muted hover:text-garnet-dark"
                  aria-label={`Remove ${markerName(row.markerId)}, row ${i + 1}`}
                >
                  ✕
                </button>
                </div>
                {row.unitNeedsConfirm && (
                  <p className="mt-2 text-sm text-ink-muted">Unit: please confirm</p>
                )}
              </div>
              )
            })}
          </div>
          <button
            ref={addButton}
            type="button"
            onClick={addRow}
            className={`mt-3 ${TOOL_BUTTON}`}
          >
            + Add a marker
          </button>
        </section>

        <section className="mt-6 grid gap-4 print:hidden">
          <Textarea
            label="2. Symptoms or reasons you tested"
            value={symptoms}
            onChange={setSymptoms}
            placeholder="e.g. 6 months of low energy and libido; sleep is fine; no weight change"
          />
          <Textarea
            label="3. When and how was blood collected?"
            value={when}
            onChange={setWhen}
            placeholder="e.g. 8:15 a.m., fasting, lab draw, not on any hormones"
          />
          <Textarea
            label="4. Your main question for the clinician"
            value={goal}
            onChange={setGoal}
            placeholder="e.g. Is my testosterone actually low, and what would confirming it involve?"
          />
        </section>

        <div className="mt-8 flex flex-wrap gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-11 rounded-lg bg-brand px-4 py-2 font-medium text-surface hover:bg-brand-dark"
          >
            Print / save as PDF
          </button>
        </div>

        {/* Printable summary */}
        <section className="mt-10 rounded-2xl border border-line bg-card print:bg-white p-6 print:border-0 print:p-0">
          <h2 className="font-serif text-xl font-semibold text-ink">Summary for my clinician</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Prepared with hormonepanel — educational worksheet, not a diagnosis.
          </p>

          <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-ink-muted">Results</h3>
          {filled.length === 0 ? (
            <p className="mt-1 text-sm text-ink-muted">No results entered yet.</p>
          ) : (
            <table className="mt-2 w-full table-fixed text-sm wrap-anywhere">
              <thead>
                <tr className="border-b border-line text-left text-ink-muted">
                  <th scope="col" className="py-1.5 pr-3 font-medium">Marker</th>
                  <th scope="col" className="py-1.5 pr-3 font-medium">Result</th>
                  <th scope="col" className="py-1.5 font-medium">Flag you entered</th>
                </tr>
              </thead>
              <tbody>
                {filled.map((r, i) => {
                  const m = MARKERS.find((x) => x.id === r.markerId)
                  return (
                    <tr key={i} className="break-inside-avoid border-b border-line last:border-0">
                      <th scope="row" className="py-1.5 pr-3 text-left font-medium text-ink">{m?.name}</th>
                      <td className="py-1.5 pr-3 text-ink-soft">{formatWorksheetResult(r)}</td>
                      <td className="py-1.5 text-ink-muted">{r.flag && r.flag !== 'ok' ? r.flag : ''}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}

          <SummaryBlock title="Symptoms / reason tested" text={symptoms} />
          <SummaryBlock title="Collection details" text={when} />
          <SummaryBlock title="Main question" text={goal} />
        </section>

        <div className="mt-8 print:hidden">
          <MedicalDisclaimer />
        </div>
      </div>
    </Page>
  )
}

function Textarea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={2}
        className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-base"
      />
    </label>
  )
}

function SummaryBlock({ title, text }: { title: string; text: string }) {
  if (!text.trim()) return null
  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">{title}</h3>
      <p className="mt-1 whitespace-pre-wrap text-sm text-ink-soft wrap-anywhere">{text}</p>
    </div>
  )
}
