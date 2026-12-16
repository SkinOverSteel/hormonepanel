import { Catalog } from '../../../components/Catalog'
import { metadataFor } from '../../../lib/catalog'

export const metadata = metadataFor('panels')
export default function Page() {
  return <Catalog section="panels" />
}
