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
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 18V9m5 9V5m5 13v-6m5 6V8" strokeLinecap="round" />
        </svg>
      </span>
      <span className="font-serif text-lg font-semibold text-ink">
        hormone<span className="text-brand-dark">panel</span>
      </span>
    </Link>
  )
}

export function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-3 focus:py-2 focus:text-surface"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-brand-wash text-brand-dark' : 'text-ink-soft hover:bg-surface hover:text-ink'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <button
            className="rounded-md p-2 text-ink-soft md:hidden"
            onClick={() => setOpen((o) => !o)}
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

function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-ink-muted">
              Understand hormone panels before you pay for one. Evidence-graded, plain language, no
              products of our own.
            </p>
            <p className="mt-3 text-sm text-ink-muted">
              A companion to{' '}
              <a
                href="https://skinoversteel.com"
                className="underline hover:text-brand-dark"
                target="_blank"
                rel="noopener noreferrer"
              >
                skinoversteel.com
              </a>
              .
            </p>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Explore</p>
            <ul className="space-y-1.5 text-sm text-ink-soft">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:text-brand-dark">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Trust</p>
            <ul className="space-y-1.5 text-sm text-ink-soft">
              <li>
                <Link to="/methodology" className="hover:text-brand-dark">
                  Evidence grading
                </Link>
              </li>
              <li>
                <Link to="/methodology#affiliate" className="hover:text-brand-dark">
                  Affiliate policy
                </Link>
              </li>
              <li>
                <Link to="/methodology#updates" className="hover:text-brand-dark">
                  Update cadence
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 space-y-3 border-t border-line pt-6">
          <MedicalDisclaimer compact />
          <p className="text-xs text-ink-muted">
            © {new Date().getFullYear()} hormonepanel. Educational use only. We sell no tests or
            supplements.
          </p>
        </div>
      </div>
    </footer>
  )
}
