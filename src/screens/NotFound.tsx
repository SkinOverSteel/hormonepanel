import { Link } from 'react-router-dom'
import { Page } from '../components/ui'
import { useSeo } from '../lib/seo'

export function NotFound() {
  useSeo({ title: 'Page not found', path: '/404', noindex: true })
  return (
    <Page>
      <div className="mx-auto max-w-reading rounded-3xl border border-line bg-card px-4 py-10 text-center">
        <p className="font-serif text-6xl font-semibold text-brand-dark">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-ink">We couldn&apos;t find that page</h1>
        <p className="mt-3 text-ink-soft">
          The page may have moved. Try one of the main sections instead.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-lg bg-brand px-4 py-2 font-medium text-surface hover:bg-brand-dark"
          >
            Home
          </Link>
          <Link
            to="/understand"
            className="rounded-lg border border-line bg-surface px-4 py-2 font-medium text-ink hover:border-brand-light"
          >
            Understand
          </Link>
          <Link
            to="/compare"
            className="rounded-lg border border-line bg-surface px-4 py-2 font-medium text-ink hover:border-brand-light"
          >
            Compare
          </Link>
        </div>
      </div>
    </Page>
  )
}
