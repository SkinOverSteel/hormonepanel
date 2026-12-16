import { comparisons } from '../../../../data/comparisons'
import { SelectionPage } from '../../../../components/SelectionPage'
import { selectionMeta } from '../../../../lib/selection'
type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return comparisons.map(({ slug }) => ({ slug }))
}
export async function generateMetadata({ params }: Props) {
  return selectionMeta('compare/' + (await params).slug)
}
export default async function Page({ params }: Props) {
  return <SelectionPage path={'compare/' + (await params).slug} />
}
