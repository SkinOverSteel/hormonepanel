import { describe, expect, it } from 'vitest'
import { parseWorksheetDraft } from './worksheetStorage'

describe('worksheet drafts', () => {
  it('restores a draft written by the earlier worksheet', () => {
    const draft = {
      rows: [{ markerId: 'total-t', value: '123', flag: 'low' }],
      symptoms: 'Example symptom',
      when: 'Morning',
      goal: 'Example question',
    }
    expect(parseWorksheetDraft(JSON.stringify(draft))).toEqual(draft)
  })

  it('retains valid entries when the saved draft contains malformed fields', () => {
    const row = { markerId: 'shbg', value: '20', flag: '' }
    expect(parseWorksheetDraft(JSON.stringify({
      rows: [null, row, { ...row, flag: false }, { ...row, markerId: 'constructor' }],
      symptoms: 42,
      goal: 'Example',
    }))).toEqual({ rows: [row], symptoms: '', goal: 'Example', when: '' })
  })

  it('accepts an empty list and declines unreadable drafts', () => {
    expect(parseWorksheetDraft('{"rows":[]}')?.rows).toEqual([])
    expect(parseWorksheetDraft('{"rows":{}}')).toBeNull()
    expect(parseWorksheetDraft('{')).toBeNull()
    expect(parseWorksheetDraft(null)).toBeNull()
  })
})
