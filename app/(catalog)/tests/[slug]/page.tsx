import { Catalog } from '../../../../components/Catalog'
import { catalogPaths, metadataFor } from '../../../../lib/catalog'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return catalogPaths
    .filter((p) => p.startsWith('tests/'))
    .map((path) => ({ slug: path.slice('tests/'.length) }))
}
export async function generateMetadata({ params }: Props) {
  return metadataFor('tests/' + (await params).slug)
}
export default async function Page({ params }: Props) {
  return <Catalog section="tests" id={(await params).slug} />
}
