import { SOURCES } from '../data/sources'
import type { GuidePage } from '../lib/guides'
import type { ContentPage } from '../lib/content'
import { origin } from '../lib/paths'

export function Schema({
  page,
  path,
  crumbs,
}: {
  page: ContentPage | GuidePage
  path: string
  crumbs: { name: string; href: string }[]
}) {
  const { data, reviewer, reviewed } = page
  const url = new URL(path, origin).href
  const publisher = { '@id': origin + '/#organization' }
  const graph = [
    { '@type': 'Organization', ...publisher, name: 'hormonepanel', url: origin + '/' },
    {
      '@type': 'MedicalWebPage',
      '@id': url,
      url,
      name: data.title,
      description: data.description,
      publisher,
      ...('sources' in page && {
        headline: page.data.heading,
        dateModified: page.data.updated,
        citation: page.sources.map((id) => SOURCES[id].url),
      }),
      ...(reviewer &&
        reviewed && {
          reviewedBy: {
            '@type': 'Person',
            name: reviewer.name,
            hasCredential: { '@type': 'EducationalOccupationalCredential', name: reviewer.credentials },
          },
          lastReviewed: reviewed,
        }),
    },
    {
      '@type': 'FAQPage',
      '@id': url + '#faq',
      mainEntity: data.faq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(({ name, href }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: new URL(href, origin).href,
      })),
    },
  ]
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
    /</g,
    '\\u003c',
  )
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
