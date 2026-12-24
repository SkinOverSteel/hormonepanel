import { useId, type ReactNode } from 'react'

export const TOOL_BUTTON =
  'min-h-11 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink-soft hover:border-brand-light'

/** The same promise on every tool. Inputs live in component state and are never sent. */
export function PrivacyNote({ children }: { children?: ReactNode }) {
  return (
    <p className="mt-4 rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink-soft print:hidden">
      <strong className="text-ink">Nothing you enter leaves your device.</strong>{' '}
      {children ?? 'This tool runs in your browser and clears when you close or reload the page.'}
    </p>
  )
}

/** Labelled decimal input with either a fixed unit or a choice of units. */
export function LabValueField<Unit extends string>({
  label,
  hint,
  value,
  onChange,
  placeholder,
  unit,
  units,
  onUnitChange,
}: {
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  unit: Unit
  units?: readonly (readonly [Unit, string])[]
  onUnitChange?: (unit: Unit) => void
}) {
  const id = useId()
  const unitId = `${id}-unit`
  const hintId = `${id}-hint`
  const describedBy = [!units && unitId, hint && hintId].filter(Boolean).join(' ') || undefined
  return (
    <div className="text-sm">
      <label htmlFor={id} className="mb-1 block font-medium text-ink">{label}</label>
      <div className="flex gap-2">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-describedby={describedBy}
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2 text-base"
        />
        {units ? (
          <div role="group" aria-label={`${label} unit`} className="flex flex-none rounded-lg border border-line">
            {units.map(([option, text]) => (
              <button
                key={option}
                type="button"
                aria-pressed={unit === option}
                onClick={() => onUnitChange?.(option)}
                className={`min-h-11 whitespace-nowrap px-2.5 py-2 text-xs font-medium first:rounded-l-lg last:rounded-r-lg ${
                  unit === option ? 'bg-brand text-surface print:text-ink' : 'bg-surface text-ink-soft print:hidden'
                }`}
              >
                {text}
              </button>
            ))}
          </div>
        ) : (
          <span id={unitId} className="grid place-items-center rounded-lg border border-line bg-surface px-3 text-sm text-ink-muted">
            {unit}
          </span>
        )}
      </div>
      {hint && <span id={hintId} className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </div>
  )
}
