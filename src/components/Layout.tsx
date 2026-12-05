import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { MedicalDisclaimer } from './Disclosure'

const NAV = [
  { to: '/understand', label: 'Understand' },
  { to: '/metabolic', label: 'Metabolic' },
  { to: '/compare', label: 'Compare' },
  { to: '/tools', label: 'Tools' },
  { to: '/find', label: 'Find' },
  { to: '/methodology', label: 'Methodology' },
]

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-brand text-surface">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 18V9m5 9V5m5 13v-6m5 6V8" strokeLinecap="round" />
        </svg>
      </span>
      <span className="font-serif text-xl font-semibold text-ink">
        hormone<span className="text-brand-dark">panel</span>
      </span>
    </Link>
  )
}

export function Layout() {
  const { pathname, hash } = useLocation()
  // The menu is open only for the location it was opened on, so navigating closes it.
  const location = pathname + hash
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === location

  useEffect(() => {
    const section = hash && document.getElementById(hash.slice(1))
    if (section) section.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-3 focus:py-2 focus:text-surface"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-brand-wash text-brand-dark' : 'text-ink-soft hover:bg-card hover:text-ink'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <button
            className="rounded-md p-2 text-ink-soft md:hidden"
            onClick={() => setOpenAt(open ? null : location)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
        {open && (
          <nav className="border-t border-line bg-paper px-4 pb-3 md:hidden">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-brand-wash text-brand-dark' : 'text-ink-soft'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}

const FOOTER_GROUPS = [
  {
    label: 'Learn',
    links: [
      { to: '/understand', label: 'Hormone guides' },
      { to: '/metabolic', label: 'Metabolic markers' },
      { to: '/understand/is-a-full-panel-worth-it', label: 'Is a full panel worth it?' },
    ],
  },
  {
    label: 'Plan your test',
    links: [
      { to: '/compare', label: 'Compare prices and panels' },
      { to: '/tools/timing-prep', label: 'Timing and prep checklist' },
      { to: '/tools/results-worksheet', label: 'Results worksheet' },
      { to: '/find', label: 'Testing directory' },
    ],
  },
  {
    label: 'How we work',
    links: [
      { to: '/methodology', label: 'Evidence and methodology' },
    ],
  },
]

function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-card print:hidden">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-12">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs leading-relaxed text-ink-soft">
              Plain-language guides to hormone tests. Compare what panels include, what they cost,
              and what to ask your clinician.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3">
            {FOOTER_GROUPS.map(({ label, links }) => (
              <div key={label}>
                <h2 className="mb-2 text-sm font-semibold text-ink">{label}</h2>
                <ul className="text-sm text-ink-soft">
                  {links.map(({ to, label }) => (
                    <li key={to}>
                      <Link to={to} className="inline-block py-1.5 hover:text-brand-dark hover:underline">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:justify-between">
          <MedicalDisclaimer compact />
          <p className="shrink-0 text-xs text-ink-muted">© {new Date().getFullYear()} hormonepanel</p>
        </div>
      </div>
    </footer>
  )
}
