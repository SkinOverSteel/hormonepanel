import { Catalog } from '../../../components/Catalog'
import { metadataFor } from '../../../lib/catalog'

export const metadata = metadataFor('cost')
export default function Page() {
  return <Catalog section="cost" />
}
