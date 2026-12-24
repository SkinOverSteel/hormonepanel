import { GRADE_META, type EvidenceGrade } from '../data/types'

const STYLES: Record<EvidenceGrade, string> = {
  A: 'bg-clinical-wash text-clinical-dark border-botanical',
  B: 'bg-plum-wash text-plum-dark border-plum-light',
  C: 'bg-clay-wash text-clay-dark border-clay-light',
  D: 'bg-garnet-wash text-garnet-dark border-garnet-light',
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
      aria-label={`Evidence grade ${grade} — ${meta.label}: ${meta.blurb}`}
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${STYLES[grade]} ${
        size === 'md' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs'
      }`}
    >
      <span className="font-serif font-semibold">{grade}</span>
      {withLabel && <span>{meta.label}</span>}
    </span>
  )
}
