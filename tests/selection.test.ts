import { it, expect } from 'vitest'
import { recommend, type Candidate } from '../lib/quiz'
import { selection, selectionPaths } from '../lib/selection'

const basic: Candidate = { id: 'basic', markers: ['a', 'b'], priced: false, home: false, excluded: [] }
const complete = { ...basic, id: 'complete', priced: true, excluded: ['NY'] }
const wide = { ...complete, id: 'wide', markers: ['a', 'b', 'c'], excluded: [] }
const kit = { ...basic, id: 'kit', home: true }
const items = [wide, basic, complete, kit]

it('ranks only eligible choices, preferring fewer extras then known totals and stable order', () => {
  expect(recommend(items, ['a', 'b', 'any', 'any', 'any'])).toBe('complete')
  expect(recommend(items, ['a', 'any', 'lab', 'any', 'NY'])).toBe('basic')
  expect(recommend(items, ['a', 'b', 'lab', 'known', 'NY'])).toBe('wide')
  expect(recommend(items, ['b', 'c', 'any', 'any', 'any'])).toBe('wide')
  expect(recommend(items, ['b', 'any', 'home', 'any', 'any'])).toBe('kit')
  expect(recommend(items, ['b', 'any', 'home', 'known', 'any'])).toBeUndefined()
  expect(recommend(items, ['a', 'd', 'any', 'any', 'any'])).toBeUndefined()
  expect(recommend([basic, kit], ['a', 'any', 'any', 'any', 'any'])).toBe('basic')
})
it('checks the full comparison slug and editorial word budget', () => {
  for (const path of selectionPaths) {
    const { data, body, pair } = selection(path)
    if (pair) expect(path).toBe('compare/' + pair.left + '-vs-' + pair.right)
    const text = [
      body,
      ...Object.values(data.decision),
      ...data.faq.flatMap((f) => [f.question, f.answer]),
    ].join(' ')
    expect(text.match(/[\p{Letter}\d][^\s]*/gu)?.length, path).toBeGreaterThanOrEqual(250)
  }
})

it('allows travel for collection only and keeps purchase exclusions in force', () => {
  const remote = { ...basic, travel: ['ME', 'ND', 'HI'], excluded: ['NY'] }
  for (const state of remote.travel) {
    expect(recommend([remote], ['a', 'b', 'lab', 'any', state])).toBeUndefined()
    expect(recommend([remote], ['a', 'b', 'lab', 'any', state], true)).toBe('basic')
  }
  expect(recommend([remote], ['a', 'b', 'lab', 'any', 'NY'], true)).toBeUndefined()
})
