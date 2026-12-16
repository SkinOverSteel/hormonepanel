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
    const { data, body } = /^content\/(quiz|compare)\//.test(file)
      ? selection(file.slice(8, -4).replace(/\/index$/, ''))
      : file.startsWith('content/understand/')
        ? readGuide(file)
        : /^content\/(tests|panels|cost)\//.test(file)
          ? readCatalog(file.slice(8, -4).replace(/\/index$/, ''))
          : readContent(file)
    if ('stage' in data && data.stage !== 'published') drafts.push(file)
    await compile(body)
  } catch (error) {
    throw new Error('Invalid content in ' + file, { cause: error })
  }
}
if (release && drafts.length) throw Error('Unpublished pages:\n' + drafts.join('\n'))
console.log('Validated', files.length, 'MDX files including', drafts.length, 'staged drafts')
