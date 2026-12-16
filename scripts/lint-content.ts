import { MARKERS } from '../data/glossary'
import { sitePage } from '../lib/site'
import { selection } from '../lib/selection'
import { globSync } from 'node:fs'
import { compile } from '@mdx-js/mdx'
import { readContent } from '../lib/content'
import { readCatalog } from '../lib/catalog'
import { readGuide } from '../lib/guides'

const release = process.argv.includes('--publish')
const files = globSync(release ? 'content/**/*.mdx' : ['content/**/*.mdx', 'drafts/**/*.mdx'])
const drafts = []
for (const file of files) {
  try {
    const { data, body } = file.startsWith('content/site/')
      ? sitePage(file.slice(13, -4))
      : file === 'content/home/index.mdx'
        ? sitePage('home')
        : /^content\/(quiz|compare)\//.test(file)
          ? selection(file.slice(8, -4).replace(/\/index$/, ''))
          : file.startsWith('content/understand/')
            ? readGuide(file)
            : /^content\/(tests|panels|cost)\//.test(file)
              ? readCatalog(file.slice(8, -4).replace(/\/index$/, ''))
              : readContent(file)
    if ('stage' in data && data.stage !== 'published') drafts.push(file)
    // Exclude shared interface copy, markup and excerpts repeated as guide FAQs.
    const marker = MARKERS.find((m) => file === 'content/tests/' + m.id + '.mdx')
    const editorial = [
      body.replace(/<[^>]*>/g, ''),
      data.heading,
      ...Object.values(data.decision),
      ...data.faq.flatMap((f) => ('slug' in data ? [f.question] : [f.question, f.answer])),
      ...('slug' in data ? [data.description, 'planning' in data ? data.planning : ''] : []),
      marker?.measures,
      marker?.why,
      marker?.caveat,
    ]
    const count = editorial.join(' ').match(/[\p{Letter}\d][^\s]*/gu)?.length ?? 0
    if (count < 250) throw Error('Only ' + count + ' editorial words')
    await compile(body)
  } catch (error) {
    throw new Error('Invalid content in ' + file, { cause: error })
  }
}
if (release && drafts.length) throw Error('Unpublished pages:\n' + drafts.join('\n'))
console.log('Validated', files.length, 'MDX files including', drafts.length, 'staged drafts')
