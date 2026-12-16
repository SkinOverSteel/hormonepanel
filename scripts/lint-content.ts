import { globSync } from 'node:fs'
import { compile } from '@mdx-js/mdx'
import { readContent } from '../lib/content'

const files = globSync(['content/**/*.mdx', 'drafts/**/*.mdx'])
for (const file of files) {
  try {
    const { body } = readContent(file)
    await compile(body)
  } catch (error) {
    throw new Error('Invalid content in ' + file, { cause: error })
  }
}
console.log('Validated', files.length, 'MDX file(s) including drafts')
