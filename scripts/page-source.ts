import { sitePage } from '../lib/site'
import { selection } from '../lib/selection'
import { readContent } from '../lib/content'
import { readCatalog } from '../lib/catalog'
import { readGuide } from '../lib/guides'

export function pageSource(file: string) {
  if (file.startsWith('content/site/')) return sitePage(file.slice(13, -4))
  if (file === 'content/home/index.mdx') return sitePage('home')
  const path = file.slice(8, -4).replace(/\/index$/, '')
  if (/^content\/(quiz|compare)\//.test(file)) return selection(path)
  if (file.startsWith('content/understand/')) return readGuide(file)
  if (/^content\/(tests|panels|cost)\//.test(file)) return readCatalog(path)
  return readContent(file)
}
