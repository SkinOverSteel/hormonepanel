import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Callout, Card } from '../../components/ui'
import { MedicalDisclaimer } from '../../components/Disclosure'
import { calcBioavailableT, ngdlToNmol, freeTpgml } from '../../lib/testosterone'
import { CrossLink } from '../../components/CrossLink'
import { useSeo } from '../../lib/seo'

type TUnit = 'ngdl' | 'nmoll'
type AlbUnit = 'gdl' | 'gl'

function num(v: string): number | null {
  if (v.trim() === '') return null
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function BioavailableT() {
  const [totalT, setTotalT] = useState('')
  const [tUnit, setTUnit] = useState<TUnit>('ngdl')
  const [shbg, setShbg] = useState('')
  const [albumin, setAlbumin] = useState('4.3')
  const [albUnit, setAlbUnit] = useState<AlbUnit>('gdl')

  useSeo({
    title: 'Bioavailable testosterone calculator',
    description:
      'Estimate free and bioavailable testosterone from total T, SHBG, and albumin using the standard Vermeulen method. Runs entirely in your browser — nothing is uploaded.',
    path: '/tools/bioavailable-testosterone',
  })

  const parsed = useMemo(() => {
    const t = num(totalT)
    const s = num(shbg)
    const a = num(albumin)
    if (t == null || s == null || a == null) return null
    const totalTnmolL = tUnit === 'ngdl' ? ngdlToNmol(t) : t
    const albuminGL = albUnit === 'gdl' ? a * 10 : a
    return calcBioavailableT({ totalTnmolL, shbgNmolL: s, albuminGL })
  }, [totalT, tUnit, shbg, albumin, albUnit])

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-3xl">
        <Link to="/tools" className="text-sm font-medium text-brand-dark hover:underline">
          ← Tools
        </Link>
        <h1 className="mt-4 text-3xl font-semibold text-ink md:text-4xl">
          Bioavailable testosterone calculator
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          A borderline <strong>total testosterone</strong> is hard to read without knowing how much is
          actually available. This estimates free and bioavailable testosterone from total T, SHBG, and
          albumin using the standard Vermeulen method.
        </p>

        <Callout tone="note">
          Everything runs in your browser — nothing is uploaded. This is an estimate, not a diagnosis;
          the lab reference method is equilibrium dialysis. Use calculated values to have a better
          conversation, not to self-treat.
        </Callout>

        <Card className="mt-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Total testosterone">
              <div className="flex gap-2">
                <input
                  inputMode="decimal"
                  value={totalT}
                  onChange={(e) => setTotalT(e.target.value)}
                  placeholder={tUnit === 'ngdl' ? 'e.g. 450' : 'e.g. 15.6'}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2"
                />
                <UnitToggle
                  value={tUnit}
                  onChange={(v) => setTUnit(v as TUnit)}
                  options={[
                    ['ngdl', 'ng/dL'],
                    ['nmoll', 'nmol/L'],
                  ]}
                />
              </div>
            </Field>

            <Field label="SHBG">
              <div className="flex gap-2">
                <input
                  inputMode="decimal"
                  value={shbg}
                  onChange={(e) => setShbg(e.target.value)}
                  placeholder="e.g. 35"
                  className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2"
                />
                <span className="grid place-items-center rounded-lg border border-line bg-surface px-3 text-sm text-ink-muted">
                  nmol/L
                </span>
              </div>
            </Field>

            <Field label="Albumin" hint="Defaults to 4.3 g/dL if you don't have it.">
              <div className="flex gap-2">
                <input
                  inputMode="decimal"
                  value={albumin}
                  onChange={(e) => setAlbumin(e.target.value)}
                  placeholder={albUnit === 'gdl' ? 'e.g. 4.3' : 'e.g. 43'}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2"
                />
                <UnitToggle
                  value={albUnit}
                  onChange={(v) => setAlbUnit(v as AlbUnit)}
                  options={[
                    ['gdl', 'g/dL'],
                    ['gl', 'g/L'],
                  ]}
                />
              </div>
            </Field>
          </div>
        </Card>

        {parsed ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Result
              label="Free testosterone"
              primary={`${parsed.freeTngdl.toFixed(1)} ng/dL`}
              secondary={`${freeTpgml(parsed.freeTnmolL).toFixed(0)} pg/mL · ${parsed.freeTpct.toFixed(
                2,
              )}% of total`}
            />
            <Result
              label="Bioavailable testosterone"
              primary={`${parsed.bioTngdl.toFixed(0)} ng/dL`}
              secondary={`${parsed.bioTnmolL.toFixed(1)} nmol/L · ${parsed.bioTpct.toFixed(
                1,
              )}% of total`}
            />
          </div>
        ) : (
          <p className="mt-6 text-sm text-ink-muted">
            Enter total testosterone, SHBG, and albumin to see calculated values.
          </p>
        )}

        <div className="mt-8 space-y-3 text-sm text-ink-soft">
          <h2 className="font-serif text-lg font-semibold text-ink">How to read this</h2>
          <p>
            Calculated free T tracks equilibrium-dialysis free T reasonably well across typical ranges.
            If your panel reported a "direct" or "analog" free testosterone, this calculated value is
            usually the more reliable number.{' '}
            <Link to="/understand/mens-t-vs-broader-panel" className="text-brand-dark hover:underline">
              Why the assay matters →
            </Link>
          </p>
          <p>
            Reference ranges for free and bioavailable testosterone depend on the lab and method, so
            compare against the range on your own report rather than a fixed cutoff.
          </p>
        </div>

        <CrossLink
          body="Low testosterone often shows up alongside low libido or erectile symptoms. Our sibling site skinoversteel.com covers the deeper men's sexual-health and testosterone conversation, including how to act on a confirmed low result."
          href="https://skinoversteel.com"
          cta="Read the testosterone & ED guides on skinoversteel.com"
        />

        <div className="mt-8">
          <MedicalDisclaimer />
        </div>

        <p className="mt-6 text-xs text-ink-muted">
          Method: Vermeulen A, Verdonck L, Kaufman JM. J Clin Endocrinol Metab. 1999. Association
          constants Kt = 1.0×10⁹ M⁻¹, Ka = 3.6×10⁴ M⁻¹.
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
  secondary,
}: {
  label: string
  primary: string
  secondary: string
}) {
  return (
    <div className="rounded-xl border border-brand-light bg-brand-wash p-5">
      <p className="text-sm font-medium text-brand-dark">{label}</p>
      <p className="mt-1 font-serif text-3xl font-semibold text-ink">{primary}</p>
      <p className="mt-1 text-sm text-ink-soft">{secondary}</p>
    </div>
  )
}
