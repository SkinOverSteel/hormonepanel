import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Callout, Card } from '../../components/ui'
import { MedicalDisclaimer } from '../../components/Disclosure'
import { CrossLink } from '../../components/CrossLink'
import { useSeo } from '../../lib/seo'
import {
  calcHomaIr,
  homaBand,
  mmollToMgdlGlucose,
  tgHdlBand,
  tgHdlRatio,
  MMOLL_TO_MGDL_TG,
  MMOLL_TO_MGDL_CHOL,
} from '../../lib/metabolic'

type GlucoseUnit = 'mgdl' | 'mmoll'
type LipidUnit = 'mgdl' | 'mmoll'

function num(v: string): number | null {
  if (v.trim() === '') return null
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function MetabolicContext() {
  const [glucose, setGlucose] = useState('')
  const [glucoseUnit, setGlucoseUnit] = useState<GlucoseUnit>('mgdl')
  const [insulin, setInsulin] = useState('')
  const [tg, setTg] = useState('')
  const [hdl, setHdl] = useState('')
  const [lipidUnit, setLipidUnit] = useState<LipidUnit>('mgdl')

  useSeo({
    title: 'Metabolic context calculator',
    description:
      'Estimate HOMA-IR from fasting glucose and insulin, and the triglyceride-to-HDL ratio, entirely in your browser. Educational context for metabolic markers — nothing is uploaded, and nothing here diagnoses.',
    path: '/tools/metabolic-context',
  })

  const homa = useMemo(() => {
    const g = num(glucose)
    const i = num(insulin)
    if (g == null || i == null) return null
    const gMgdl = glucoseUnit === 'mmoll' ? mmollToMgdlGlucose(g) : g
    const value = calcHomaIr({ fastingGlucoseMgdl: gMgdl, fastingInsulinUiuMl: i })
    return { value, band: homaBand(value) }
  }, [glucose, glucoseUnit, insulin])

  const ratio = useMemo(() => {
    const t = num(tg)
    const h = num(hdl)
    if (t == null || h == null) return null
    const tMgdl = lipidUnit === 'mmoll' ? t * MMOLL_TO_MGDL_TG : t
    const hMgdl = lipidUnit === 'mmoll' ? h * MMOLL_TO_MGDL_CHOL : h
    const value = tgHdlRatio(tMgdl, hMgdl)
    return { value, band: tgHdlBand(value) }
  }, [tg, hdl, lipidUnit])

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-3xl">
        <Link to="/tools" className="text-sm font-medium text-brand-dark hover:underline">
          ← Tools
        </Link>
        <h1 className="mt-4 text-3xl font-semibold text-ink md:text-4xl">
          Metabolic context calculator
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          Two simple, transparent surrogates that put fasting lab values in context:{' '}
          <strong>HOMA-IR</strong> (from fasting glucose and insulin) and the{' '}
          <strong>triglyceride-to-HDL ratio</strong>. Both are often asked about in the GLP-1 era.
        </p>

        <Callout tone="note">
          Everything runs in your browser — nothing is uploaded. These are research-grade surrogates,
          not diagnostic tests. Cutoffs vary by population and assay, so the band labels are
          descriptive context, never a verdict. Read your own lab&apos;s reference ranges, and decide
          anything real with a clinician.
        </Callout>

        {/* HOMA-IR */}
        <Card className="mt-6">
          <h2 className="font-serif text-lg font-semibold text-ink">HOMA-IR</h2>
          <p className="mt-1 text-sm text-ink-soft">Insulin resistance estimate from two fasting values.</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field label="Fasting glucose">
              <div className="flex gap-2">
                <input
                  inputMode="decimal"
                  value={glucose}
                  onChange={(e) => setGlucose(e.target.value)}
                  placeholder={glucoseUnit === 'mgdl' ? 'e.g. 92' : 'e.g. 5.1'}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2"
                />
                <UnitToggle
                  value={glucoseUnit}
                  onChange={(v) => setGlucoseUnit(v as GlucoseUnit)}
                  options={[
                    ['mgdl', 'mg/dL'],
                    ['mmoll', 'mmol/L'],
                  ]}
                />
              </div>
            </Field>
            <Field label="Fasting insulin">
              <div className="flex gap-2">
                <input
                  inputMode="decimal"
                  value={insulin}
                  onChange={(e) => setInsulin(e.target.value)}
                  placeholder="e.g. 8"
                  className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2"
                />
                <span className="grid place-items-center rounded-lg border border-line bg-surface px-3 text-sm text-ink-muted">
                  µIU/mL
                </span>
              </div>
            </Field>
          </div>
          {homa ? (
            <Result
              label="Estimated HOMA-IR"
              primary={homa.value.toFixed(1)}
              band={homa.band.label}
              secondary={homa.band.note}
            />
          ) : (
            <p className="mt-4 text-sm text-ink-muted">Enter fasting glucose and insulin to estimate.</p>
          )}
        </Card>

        {/* TG:HDL */}
        <Card className="mt-6">
          <h2 className="font-serif text-lg font-semibold text-ink">Triglyceride-to-HDL ratio</h2>
          <p className="mt-1 text-sm text-ink-soft">
            A low-cost surrogate some studies link with insulin resistance. Use the same unit for both.
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field label="Triglycerides">
              <div className="flex gap-2">
                <input
                  inputMode="decimal"
                  value={tg}
                  onChange={(e) => setTg(e.target.value)}
                  placeholder={lipidUnit === 'mgdl' ? 'e.g. 110' : 'e.g. 1.2'}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2"
                />
                <UnitToggle
                  value={lipidUnit}
                  onChange={(v) => setLipidUnit(v as LipidUnit)}
                  options={[
                    ['mgdl', 'mg/dL'],
                    ['mmoll', 'mmol/L'],
                  ]}
                />
              </div>
            </Field>
            <Field label="HDL cholesterol">
              <div className="flex gap-2">
                <input
                  inputMode="decimal"
                  value={hdl}
                  onChange={(e) => setHdl(e.target.value)}
                  placeholder={lipidUnit === 'mgdl' ? 'e.g. 55' : 'e.g. 1.4'}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2"
                />
                <span className="grid place-items-center rounded-lg border border-line bg-surface px-3 text-sm text-ink-muted">
                  {lipidUnit === 'mgdl' ? 'mg/dL' : 'mmol/L'}
                </span>
              </div>
            </Field>
          </div>
          {ratio ? (
            <Result
              label="TG : HDL ratio"
              primary={ratio.value.toFixed(1)}
              band={ratio.band.label}
              secondary={ratio.band.note}
            />
          ) : (
            <p className="mt-4 text-sm text-ink-muted">Enter triglycerides and HDL to estimate.</p>
          )}
        </Card>

        <div className="mt-8 space-y-3 text-sm text-ink-soft">
          <h2 className="font-serif text-lg font-semibold text-ink">How to read this</h2>
          <p>
            Both numbers summarize fasting labs you already have; neither adds a new test. They are
            useful for a conversation, not for self-diagnosis or self-treatment. For the markers
            themselves and what they mean, see the{' '}
            <Link to="/metabolic" className="text-brand-dark hover:underline">
              GLP-1-era metabolic panels
            </Link>
            .
          </p>
          <p>
            Fasting insulin assays are not standardized, so a HOMA-IR from one lab is not directly
            comparable to another. Triglycerides are very sensitive to your last meal and alcohol —
            use a properly fasted sample.
          </p>
        </div>

        <CrossLink
          body="Metabolic health and testosterone move together, especially in men. skinoversteel.com covers the deeper body-composition and testosterone conversation downstream of these numbers."
          href="https://skinoversteel.com"
          cta="Read the metabolic & testosterone guides on skinoversteel.com"
        />

        <div className="mt-8">
          <MedicalDisclaimer />
        </div>

        <p className="mt-6 text-xs text-ink-muted">
          Methods: HOMA-IR = (fasting glucose [mg/dL] × fasting insulin [µIU/mL]) / 405 (Matthews
          DR, et al. Diabetologia. 1985). TG:HDL is a published surrogate with population-dependent
          cutoffs; both are educational context, not diagnostic tests.
        </p>
      </div>
    </Page>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  )
}

function UnitToggle({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (v: string) => void
  options: [string, string][]
}) {
  return (
    <div className="flex flex-none overflow-hidden rounded-lg border border-line">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`whitespace-nowrap px-2.5 py-2 text-xs font-medium ${
            value === v ? 'bg-brand text-surface' : 'bg-surface text-ink-soft'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function Result({
  label,
  primary,
  band,
  secondary,
}: {
  label: string
  primary: string
  band: string
  secondary: string
}) {
  return (
    <div className="mt-5 rounded-xl border border-brand-light bg-brand-wash p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-brand-dark">{label}</p>
        <span className="rounded-full border border-brand-light bg-surface px-2.5 py-0.5 text-xs font-medium text-brand-dark">
          {band}
        </span>
      </div>
      <p className="mt-1 font-serif text-3xl font-semibold text-ink">{primary}</p>
      <p className="mt-1 text-sm text-ink-soft">{secondary}</p>
    </div>
  )
}
