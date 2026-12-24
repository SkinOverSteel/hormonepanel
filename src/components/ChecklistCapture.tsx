import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CHECKLIST_OFFER } from '../data/homepage'

const EMAIL_KEY = 'hp-checklist-email'

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function ChecklistCapture() {
  const emailId = useId()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function reveal() {
    setOpen(true)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = email.trim()
    if (!isEmail(value)) {
      setError('Enter an email address, or use View checklist now.')
      return
    }
    try {
      localStorage.setItem(EMAIL_KEY, value)
    } catch {
      // Private mode can block storage; the printable copy still opens.
    }
    setError('')
    setSaved(true)
    setOpen(true)
  }

  return (
    <section className="mt-10 rounded-2xl border border-line bg-card p-5 sm:p-6" aria-labelledby="checklist-offer-heading">
      <h2 id="checklist-offer-heading" className="text-2xl font-semibold text-ink">
        {CHECKLIST_OFFER.heading}
      </h2>
      <p className="mt-2 max-w-reading text-ink-soft">{CHECKLIST_OFFER.lead}</p>
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end">
        <button
          type="button"
          onClick={reveal}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
        >
          {CHECKLIST_OFFER.instantViewLabel}
        </button>
        <form className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-end" onSubmit={onSubmit} noValidate>
          <div className="min-w-0 flex-1">
            <label htmlFor={emailId} className="mb-1 block text-sm font-medium text-ink">
              {CHECKLIST_OFFER.emailLabel}
            </label>
            <input
              id={emailId}
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-control bg-surface px-3 text-ink"
            />
            <p className="mt-1 text-xs text-ink-muted">{CHECKLIST_OFFER.emailHint}</p>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-control px-4 font-semibold text-ink hover:bg-paper"
          >
            {CHECKLIST_OFFER.submitLabel}
          </button>
        </form>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-garnet-dark">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mt-3 text-sm text-clinical-dark">
          Printable copy is open below. The address stays on this device.
        </p>
      )}
      {open && (
        <div className="mt-5 rounded-xl border border-line bg-surface p-4">
          <h3 className="font-serif text-lg font-semibold text-ink">Checklist preview</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
            {CHECKLIST_OFFER.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link to="/tools/timing-prep" className="font-semibold text-brand-dark underline underline-offset-4">
              Open the full timing and prep checklist
            </Link>
            <Link to="/tools/results-worksheet" className="font-semibold text-brand-dark underline underline-offset-4">
              Open the clinician worksheet
            </Link>
          </div>
        </div>
      )}
    </section>
  )
}
