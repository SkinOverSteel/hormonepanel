import './guide.css'
import { notFound } from 'next/navigation'
import { ClinicalPage } from '../../../components/ClinicalPage'
import { year } from '../../../lib/content'
import { listGuides } from '../../../lib/guides'
import { sitePath } from '../../../lib/paths'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false

const guides = listGuides()
export function generateStaticParams() {
  return guides.map(({ data }) => ({ slug: data.slug }))
}

async function getGuide({ params }: Props) {
  const { slug } = await params
  const page = guides.find((guide) => guide.data.slug === slug)
  if (!page) notFound()
  return page
}

export async function generateMetadata(props: Props) {
  const { data } = await getGuide(props)
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: '/understand/' + data.slug },
    robots: data.stage === 'published' ? undefined : { index: false, follow: false },
  }
}

export default async function Guide(props: Props) {
  const page = await getGuide(props)
  const { data } = page
  const heading = (
    <div className="guide-heading">
      <h1>
        <span className="eyebrow">{year} testing guide</span>
        <span>{data.heading}</span>
      </h1>
      <img width="384" height="307" src="/images/serum-384.webp" alt="" />
    </div>
  )
  return (
    <article className="guide">
      <ClinicalPage
        page={page}
        path={'/understand/' + data.slug}
        heading={heading}
        parents={[{ name: 'Understand', href: '/understand' }]}
      >
        {data.stage === 'migration' && (
          <a href={sitePath(data.next.href)} className="button guide-next">
            {data.next.label}
          </a>
        )}
      </ClinicalPage>
    </article>
  )
}
