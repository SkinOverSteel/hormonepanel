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
    <header className="mb-10 max-w-reading">
      {eyebrow && (
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-dark">{eyebrow}</p>
      )}
      <h1 className="text-3xl font-semibold text-ink md:text-4xl">{title}</h1>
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
    key: 'border-brand-light bg-brand-wash text-brand-dark',
  }[tone]
  const label = { note: 'Note', caution: 'Caution', key: 'Key idea' }[tone]
  return (
    <div className={`my-6 rounded-lg border px-4 py-3 text-[0.95rem] leading-relaxed ${styles}`}>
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
    <As id={id} className={`rounded-xl border border-line bg-surface p-5 shadow-sm ${className}`}>
      {children}
    </As>
  )
}
