/**
 * Cross-links to skinoversteel.com, the sibling site that owns the deeper
 * men's sexual-health / testosterone / ED conversation. hormonepanel owns the
 * broader "which panel, what's in it, what does it cost, how do I read it"
 * layer. These links feed readers between the two.
 */

interface CrossLinkProps {
  heading?: string
  body: string
  href: string
  cta: string
}

export function CrossLink({
  heading = 'From our sibling site, skinoversteel.com',
  body,
  href,
  cta,
}: CrossLinkProps) {
  return (
    <aside className="my-8 rounded-xl border border-brand-light bg-brand-wash p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-dark">{heading}</p>
      <p className="mt-2 text-ink-soft">{body}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 font-medium text-brand-dark hover:gap-2"
      >
        {cta}
        <span aria-hidden>↗</span>
      </a>
    </aside>
  )
}
