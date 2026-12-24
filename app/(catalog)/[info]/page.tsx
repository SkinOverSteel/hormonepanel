import { ClinicalPage } from '../../../components/ClinicalPage'
import { infoPages, sitePage, siteMeta } from '../../../lib/site'
import { year } from '../../../lib/content'
import { reviewers } from '../../../data/reviewers'
type Props = { params: Promise<{ info: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return infoPages.map((info) => ({ info }))
}
export async function generateMetadata({ params }: Props) {
  return siteMeta((await params).info)
}
export default async function Info({ params }: Props) {
  const { info } = await params
  const page = sitePage(info)
  return (
    <article className="catalog">
      <ClinicalPage
        page={page}
        path={'/' + info}
        heading={
          <div className="catalog-heading">
            <h1>
              <span className="eyebrow">{year} {info === 'genetic-testing' ? 'report guide' : 'editorial standards'}</span>
              {page.data.heading}
            </h1>
          </div>
        }
      >
        {info === 'reviewers' && (
          <section className="catalog-section">
            <h2>Clinical reviewers</h2>
            {reviewers.length ? (
              reviewers.map((r) => (
                <p key={r.id}>
                  {r.name}, {r.credentials}
                </p>
              ))
            ) : (
              <p>— Clinical review is pending. No reviewer has signed off on these drafts.</p>
            )}
          </section>
        )}
      </ClinicalPage>
    </article>
  )
}
