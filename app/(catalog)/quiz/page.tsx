import { SelectionPage } from '../../../components/SelectionPage'
import { selectionMeta } from '../../../lib/selection'
export const metadata = selectionMeta('quiz')
export default function Page() {
  return <SelectionPage path="quiz" />
}
