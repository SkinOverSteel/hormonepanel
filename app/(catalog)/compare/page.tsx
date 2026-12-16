import { SelectionPage } from '../../../components/SelectionPage'
import { selectionMeta } from '../../../lib/selection'
export const metadata = selectionMeta('compare')
export default function Page() {
  return <SelectionPage path="compare" />
}
