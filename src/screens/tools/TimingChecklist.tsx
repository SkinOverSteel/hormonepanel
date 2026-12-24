import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Callout, Card } from '../../components/ui'
import { MedicalDisclaimer } from '../../components/Disclosure'
import { PrivacyNote, TOOL_BUTTON } from '../../components/ToolFields'
import { useSeo } from '../../lib/seo'

interface ChecklistItem {
  text: string
  detail?: string
}

export function TimingChecklist() {
  const [sex, setSex] = useState<'male' | 'female'>('male')
  const [cycling, setCycling] = useState(false)
  const [testingT, setTestingT] = useState(true)
  const [testingThyroid, setTestingThyroid] = useState(false)
  const [testingCortisol, setTestingCortisol] = useState(false)
  const [atHome, setAtHome] = useState(false)

  useSeo({
    title: 'Timing & prep checklist',
    description:
      'Bad timing is the most common reason a hormone result is uninterpretable. Answer a few questions and get a tailored checklist to prepare for your blood draw.',
    path: '/tools/timing-prep',
  })

  const items = useMemo<ChecklistItem[]>(() => {
    const list: ChecklistItem[] = []
    if (testingT) {
      list.push({
        text: 'Collect in the morning, roughly 7–10 a.m.',
        detail: 'Testosterone peaks in the morning; later draws can read falsely low.',
      })
      list.push({
        text: 'Fast beforehand (water is fine).',
        detail: 'Eating, especially sugar, can transiently lower testosterone readings.',
      })
      list.push({
        text: 'If this is to confirm a low result, plan a second morning draw on a different day.',
        detail: 'Guidelines want low testosterone confirmed before any decisions.',
      })
    }
    if (cortisol()) {
      list.push({
        text: 'For a morning cortisol, draw close to 8 a.m.',
        detail: 'Cortisol follows a steep daily rhythm; timing is the whole game.',
      })
    }
    if (testingThyroid) {
      list.push({
        text: 'Be consistent with timing and biotin supplements.',
        detail:
          'High-dose biotin (often in hair/nail supplements) can distort thyroid and some hormone assays — pause it ~2 days before if your clinician agrees.',
      })
    }
    if (sex === 'female' && cycling) {
      list.push({
        text: 'Note which day of your cycle you are on (day 1 = first day of your period).',
        detail: 'FSH, LH, estradiol, and progesterone are only interpretable with cycle timing.',
      })
      list.push({
        text: 'For ovarian-reserve/early-cycle markers, many protocols draw on cycle days 2–4.',
        detail: 'Confirm the exact window your clinician or kit specifies.',
      })
      list.push({
        text: 'To confirm ovulation with progesterone, draw ~7 days before your expected period.',
      })
    }
    if (atHome) {
      list.push({
        text: 'Warm your hands and collect enough blood in one go.',
        detail: 'Under-filled finger-stick cards are the most common cause of a rejected sample.',
      })
      list.push({
        text: 'Mail the sample back the same day, early in the week.',
        detail: 'Samples sitting over a weekend can degrade and get rejected.',
      })
    }
    list.push({
      text: 'List every medication and supplement you take.',
      detail: 'Testosterone, DHEA, biotin, steroids, and hormonal birth control all change results.',
    })
    list.push({
      text: 'Avoid a hard workout the day before.',
      detail: 'Intense exercise can transiently shift several hormones.',
    })
    return list

    function cortisol() {
      return testingCortisol
    }
  }, [sex, cycling, testingT, testingThyroid, testingCortisol, atHome])

  const copyText = useMemo(
    () => 'Hormone panel prep checklist\n\n' + items.map((i) => `☐ ${i.text}${i.detail ? `\n   (${i.detail})` : ''}`).join('\n'),
    [items],
  )

  const [copyStatus, setCopyStatus] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText)
      setCopyStatus('Checklist copied.')
    } catch {
      setCopyStatus('Your browser blocked copying. Print the checklist or select the text below.')
    }
  }

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-3xl">
        <Link to="/tools" className="text-sm font-medium text-brand-dark hover:underline print:hidden">
          ← Tools
        </Link>
        <h1 className="mt-4 text-3xl font-semibold text-ink md:text-4xl">Timing &amp; prep checklist</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          Bad timing is the most common reason a hormone result is uninterpretable. Answer a few
          questions and get a tailored checklist to prepare for your draw.
        </p>

        <PrivacyNote />

        <Callout tone="note">
          General preparation guidance, not instructions for your specific test. Always follow the
          timing your clinician or test kit specifies — it wins over anything here.
        </Callout>

        <Card className="mt-6 print:hidden">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block font-medium text-ink">Sex</span>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as 'male' | 'female')}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-base"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <Check label="I test testosterone / androgens" checked={testingT} onChange={setTestingT} />
            {sex === 'female' && (
              <Check label="I currently have menstrual cycles" checked={cycling} onChange={setCycling} />
            )}
            <Check label="I test thyroid (TSH, etc.)" checked={testingThyroid} onChange={setTestingThyroid} />
            <Check label="I test cortisol" checked={testingCortisol} onChange={setTestingCortisol} />
            <Check label="At-home collection kit" checked={atHome} onChange={setAtHome} />
          </div>
        </Card>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-semibold text-ink">Your checklist</h2>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button type="button" onClick={copy} className={TOOL_BUTTON}>Copy checklist</button>
            <button type="button" onClick={() => window.print()} className={TOOL_BUTTON}>Print / save as PDF</button>
          </div>
        </div>
        <p role="status" className="mt-2 text-sm text-ink-soft print:hidden">{copyStatus}</p>
        <ul className="mt-3 space-y-2.5">
          {items.map((it) => (
            <li key={it.text} className="flex break-inside-avoid gap-3 rounded-lg border border-line bg-surface p-3">
              <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-sm border border-brand-light text-brand-dark">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 print:hidden" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div>
                <p className="text-ink">{it.text}</p>
                {it.detail && <p className="mt-0.5 text-sm text-ink-muted">{it.detail}</p>}
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <MedicalDisclaimer />
        </div>
      </div>
    </Page>
  )
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 self-end rounded-lg border border-line bg-paper px-3 py-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-brand"
      />
      <span className="text-ink-soft">{label}</span>
    </label>
  )
}
