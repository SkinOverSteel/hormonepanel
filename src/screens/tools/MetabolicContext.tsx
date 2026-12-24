import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Callout, Card } from '../../components/ui'
import { MedicalDisclaimer } from '../../components/Disclosure'
import { LabValueField, PrivacyNote } from '../../components/ToolFields'
import { useSeo } from '../../lib/seo'
import { parsePositive } from '../../lib/toolInput'
import {
  calcHomaIr,
  homaBand,
  mmollToMgdlGlucose,
  tgHdlBand,
  tgHdlRatio,
  MMOLL_TO_MGDL_TG,
  MMOLL_TO_MGDL_CHOL,
} from '../../lib/metabolic'

type MassUnit = 'mgdl' | 'mmoll'

const UNITS = [['mgdl', 'mg/dL'], ['mmoll', 'mmol/L']] as const

export function MetabolicContext() {
  const [glucose, setGlucose] = useState('')
  const [glucoseUnit, setGlucoseUnit] = useState<MassUnit>('mgdl')
  const [insulin, setInsulin] = useState('')
  const [tg, setTg] = useState('')
  const [hdl, setHdl] = useState('')
  const [lipidUnit, setLipidUnit] = useState<MassUnit>('mgdl')

  useSeo({
    title: 'Metabolic context calculator',
    description:
      'Estimate HOMA-IR from fasting glucose and insulin, and the triglyceride-to-HDL ratio, entirely in your browser. Educational context for metabolic markers — nothing is uploaded, and nothing here diagnoses.',
    path: '/tools/metabolic-context',
  })

  const homa = useMemo(() => {
    const g = parsePositive(glucose)
    const i = parsePositive(insulin)
    if (g == null || i == null) return null
    const gMgdl = glucoseUnit === 'mmoll' ? mmollToMgdlGlucose(g) : g
    const value = calcHomaIr({ fastingGlucoseMgdl: gMgdl, fastingInsulinUiuMl: i })
    return { value, band: homaBand(value) }
  }, [glucose, glucoseUnit, insulin])

  const ratio = useMemo(() => {
    const t = parsePositive(tg)
    const h = parsePositive(hdl)
    if (t == null || h == null) return null
    const tMgdl = lipidUnit === 'mmoll' ? t * MMOLL_TO_MGDL_TG : t
    const hMgdl = lipidUnit === 'mmoll' ? h * MMOLL_TO_MGDL_CHOL : h
    const value = tgHdlRatio(tMgdl, hMgdl)
    return { value, band: tgHdlBand(value) }
  }, [tg, hdl, lipidUnit])

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-3xl">
        <Link to="/tools" className="text-sm font-medium text-brand-dark hover:underline print:hidden">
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

        <PrivacyNote />

        <Callout tone="note">
          These are research-grade surrogates,
          not diagnostic tests. Cutoffs vary by population and assay, so the band labels are
          descriptive context, never a verdict. Read your own lab&apos;s reference ranges, and decide
          anything real with a clinician.
        </Callout>

        {/* HOMA-IR */}
        <Card className="mt-6">
          <h2 className="font-serif text-lg font-semibold text-ink">HOMA-IR</h2>
          <p className="mt-1 text-sm text-ink-soft">Insulin resistance estimate from two fasting values.</p>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <LabValueField
              label="Fasting glucose"
              value={glucose}
              onChange={setGlucose}
              placeholder={glucoseUnit === 'mgdl' ? 'e.g. 92' : 'e.g. 5.1'}
              unit={glucoseUnit}
              units={UNITS}
              onUnitChange={setGlucoseUnit}
            />
            <LabValueField
              label="Fasting insulin"
              value={insulin}
              onChange={setInsulin}
              placeholder="e.g. 8"
              unit="µIU/mL"
            />
          </div>
          <div role="status">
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
          </div>
        </Card>

        {/* TG:HDL */}
        <Card className="mt-6">
          <h2 className="font-serif text-lg font-semibold text-ink">Triglyceride-to-HDL ratio</h2>
          <p className="mt-1 text-sm text-ink-soft">
            A low-cost surrogate some studies link with insulin resistance. Use the same unit for both.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <LabValueField
              label="Triglycerides"
              value={tg}
              onChange={setTg}
              placeholder={lipidUnit === 'mgdl' ? 'e.g. 110' : 'e.g. 1.2'}
              unit={lipidUnit}
              units={UNITS}
              onUnitChange={setLipidUnit}
            />
            <LabValueField
              label="HDL cholesterol"
              value={hdl}
              onChange={setHdl}
              placeholder={lipidUnit === 'mgdl' ? 'e.g. 55' : 'e.g. 1.4'}
              unit={lipidUnit === 'mgdl' ? 'mg/dL' : 'mmol/L'}
            />
          </div>
          <div role="status">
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
          </div>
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
