import { globSync } from 'node:fs'
import { compile } from '@mdx-js/mdx'
import { readContent } from '../lib/content'
import { readGuide } from '../lib/guides'

const release = process.argv.includes('--publish')
const files = globSync(release ? 'content/**/*.mdx' : ['content/**/*.mdx', 'drafts/**/*.mdx'])
const drafts = []
for (const file of files) {
  try {
    const { data, body } = file.startsWith('content/understand/') ? readGuide(file) : readContent(file)
    if ('stage' in data && data.stage !== 'published') drafts.push(file)
    await compile(body)
  } catch (error) {
    throw new Error('Invalid content in ' + file, { cause: error })
  }
}
if (release && drafts.length) throw Error('Unpublished guides:\n' + drafts.join('\n'))
console.log('Validated', files.length, 'MDX files including', drafts.length, 'guide drafts')
