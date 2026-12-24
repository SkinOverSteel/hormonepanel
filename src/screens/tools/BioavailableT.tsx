import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Callout, Card } from '../../components/ui'
import { MedicalDisclaimer } from '../../components/Disclosure'
import { LabValueField, PrivacyNote } from '../../components/ToolFields'
import { calcBioavailableT, ngdlToNmol, freeTpgml } from '../../lib/testosterone'
import { parsePositive } from '../../lib/toolInput'
import { useSeo } from '../../lib/seo'

type TUnit = 'ngdl' | 'nmoll'
type AlbUnit = 'gdl' | 'gl'

const T_UNITS = [['ngdl', 'ng/dL'], ['nmoll', 'nmol/L']] as const
const ALB_UNITS = [['gdl', 'g/dL'], ['gl', 'g/L']] as const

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
    const t = parsePositive(totalT)
    const s = parsePositive(shbg)
    const a = parsePositive(albumin)
    if (t == null || s == null || a == null) return null
    const totalTnmolL = tUnit === 'ngdl' ? ngdlToNmol(t) : t
    const albuminGL = albUnit === 'gdl' ? a * 10 : a
    return calcBioavailableT({ totalTnmolL, shbgNmolL: s, albuminGL })
  }, [totalT, tUnit, shbg, albumin, albUnit])

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-3xl">
        <Link to="/tools" className="text-sm font-medium text-brand-dark hover:underline print:hidden">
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

        <PrivacyNote />

        <Callout tone="note">
          This is an estimate, not a diagnosis;
          the lab reference method is equilibrium dialysis. Use calculated values to have a better
          conversation, not to self-treat.
        </Callout>

        <Card className="mt-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <LabValueField
              label="Total testosterone"
              value={totalT}
              onChange={setTotalT}
              placeholder={tUnit === 'ngdl' ? 'e.g. 450' : 'e.g. 15.6'}
              unit={tUnit}
              units={T_UNITS}
              onUnitChange={setTUnit}
            />

            <LabValueField
              label="SHBG"
              value={shbg}
              onChange={setShbg}
              placeholder="e.g. 35"
              unit="nmol/L"
            />

            <LabValueField
              label="Albumin"
              hint="Defaults to 4.3 g/dL if you don't have it."
              value={albumin}
              onChange={setAlbumin}
              placeholder={albUnit === 'gdl' ? 'e.g. 4.3' : 'e.g. 43'}
              unit={albUnit}
              units={ALB_UNITS}
              onUnitChange={setAlbUnit}
            />
          </div>
        </Card>

        <div role="status">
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
        </div>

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
