import { readContent } from '../lib/content'
import { ClinicalPage } from '../components/ClinicalPage'
import { HomeHero, HomeDirectory } from '../components/Home'

const page = readContent('drafts/home.mdx')
export const metadata = {
  title: page.data.title,
  description: page.data.description,
  robots: { index: false, follow: false },
  alternates: { canonical: '/' },
}

export default function Home() {
  return (
    <ClinicalPage page={page} path="/" heading={<HomeHero data={page.data} />}>
      <HomeDirectory />
    </ClinicalPage>
  )
}
