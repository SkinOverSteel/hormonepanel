import { GuideNavigation } from './GuideBody'
import type { GuidePage } from '../lib/guides'
import type { ReactNode } from 'react'
import { year, type ContentPage } from '../lib/content'
import { Decision } from './Decision'
import { PageSections } from './PageSections'
import { Schema } from './Schema'

export function ClinicalPage({
  page,
  path,
  heading,
  children,
  parents = [],
}: {
  page: ContentPage | GuidePage
  path: string
  heading?: ReactNode
  children?: ReactNode
  parents?: { name: string; href: string }[]
}) {
  const slug = path.split('/').filter(Boolean).at(-1) ?? 'home'
  const crumbs = [{ name: 'Home', href: '/' }, ...parents]
  if (path !== '/') crumbs.push({ name: page.data.heading, href: path })
  return (
    <>
      {heading ?? (
        <h1 className="my-8">
          {page.data.heading} ({year})
        </h1>
      )}
      {'decision' in page.data && <Decision data={page.data} slug={slug} />}
      {children}
      {'headings' in page ? (
        <div className="guide-layout">
          <GuideNavigation page={page} />
          <PageSections page={page} path={path} />
        </div>
      ) : (
        <PageSections page={page} path={path} />
      )}
      <Schema page={page} path={path} crumbs={crumbs} />
    </>
  )
}
