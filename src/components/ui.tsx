import type { ReactNode } from 'react'

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-4 py-10 md:py-14 ${className}`}>{children}</div>
}

export function PageHeader({
  eyebrow,
  title,
  lead,
}: {
  eyebrow?: string
  title: string
  lead?: ReactNode
}) {
  return (
    <header className="mb-8 max-w-reading border-l-2 border-terracotta pl-4 sm:pl-5">
      {eyebrow && (
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-dark">{eyebrow}</p>
      )}
      <h1 className="text-3xl font-semibold leading-tight text-ink md:text-4xl/10">{title}</h1>
      {lead && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{lead}</p>}
    </header>
  )
}

export function Callout({
  tone,
  children,
}: {
  tone: 'note' | 'caution' | 'key'
  children: ReactNode
}) {
  const styles = {
    note: 'border-line bg-surface text-ink-soft',
    caution: 'border-clay-light bg-clay-wash text-clay-dark',
    key: 'border-botanical bg-clinical-wash text-clinical-dark',
  }[tone]
  const label = { note: 'Note', caution: 'Caution', key: 'Key idea' }[tone]
  return (
    <div className={`my-6 rounded-2xl border px-4 py-3 text-[0.95rem] leading-relaxed ${styles}`}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide opacity-80">
        {label}
      </span>
      {children}
    </div>
  )
}

export function Card({
  children,
  className = '',
  as: As = 'div',
  id,
}: {
  children: ReactNode
  className?: string
  as?: 'div' | 'article' | 'li'
  id?: string
}) {
  return (
    <As id={id} className={`min-w-0 rounded-2xl border border-line bg-card p-5 shadow-xs ${className}`}>
      {children}
    </As>
  )
}
