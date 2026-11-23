import { GRADE_META, type EvidenceGrade } from '../data/types'

const STYLES: Record<EvidenceGrade, string> = {
  A: 'bg-brand-wash text-brand-dark border-brand-light',
  B: 'bg-sky-50 text-sky-800 border-sky-200',
  C: 'bg-amber-50 text-amber-800 border-amber-200',
  D: 'bg-rose-50 text-rose-800 border-rose-200',
}

export function GradeBadge({
  grade,
  withLabel = true,
  size = 'sm',
}: {
  grade: EvidenceGrade
  withLabel?: boolean
  size?: 'sm' | 'md'
}) {
  const meta = GRADE_META[grade]
  return (
    <span
      title={`Evidence grade ${grade} — ${meta.label}: ${meta.blurb}`}
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${STYLES[grade]} ${
        size === 'md' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs'
      }`}
    >
      <span className="font-serif font-semibold">{grade}</span>
      {withLabel && <span>{meta.label}</span>}
    </span>
  )
}
