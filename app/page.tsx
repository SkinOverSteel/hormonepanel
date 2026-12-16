import { sitePage, siteMeta } from '../lib/site'
import { ClinicalPage } from '../components/ClinicalPage'
import { HomeHero, HomeDirectory } from '../components/Home'

const page = sitePage('home')
export const metadata = siteMeta('home')

export default function Home() {
  return (
    <ClinicalPage page={page} path="/" heading={<HomeHero data={page.data} />}>
      <HomeDirectory />
    </ClinicalPage>
  )
}
