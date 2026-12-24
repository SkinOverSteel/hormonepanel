import { describe, expect, it } from 'vitest'
import {
  emptyWorksheetRow,
  formatWorksheetResult,
  parseWorksheetDraft,
  printedUnit,
  reportingUnits,
} from './worksheetStorage'

describe('worksheet drafts', () => {
  it('restores a draft written by the earlier worksheet and marks units for confirmation', () => {
    const draft = {
      rows: [{ markerId: 'total-t', value: '123', flag: 'low' }],
      symptoms: 'Example symptom',
      when: 'Morning',
      goal: 'Example question',
    }
    expect(parseWorksheetDraft(JSON.stringify(draft))).toEqual({
      rows: [{
        markerId: 'total-t',
        value: '123',
        flag: 'low',
        unit: '',
        unitOther: '',
        range: '',
        unitNeedsConfirm: true,
      }],
      symptoms: 'Example symptom',
      goal: 'Example question',
      when: 'Morning',
    })
  })

  it('retains valid entries when the saved draft contains malformed fields', () => {
    const row = { markerId: 'shbg', value: '20', flag: '' }
    expect(parseWorksheetDraft(JSON.stringify({
      rows: [null, row, { ...row, flag: false }, { ...row, markerId: 'constructor' }],
      symptoms: 42,
      goal: 'Example',
    }))).toEqual({
      rows: [{
        markerId: 'shbg',
        value: '20',
        flag: '',
        unit: '',
        unitOther: '',
        range: '',
        unitNeedsConfirm: true,
      }],
      symptoms: '',
      goal: 'Example',
      when: '',
    })
  })

  it('accepts an empty list and declines unreadable drafts', () => {
    expect(parseWorksheetDraft('{"rows":[]}')?.rows).toEqual([])
    expect(parseWorksheetDraft('{"rows":{}}')).toBeNull()
    expect(parseWorksheetDraft('{')).toBeNull()
    expect(parseWorksheetDraft(null)).toBeNull()
  })

  it('keeps a newly saved unit, other unit and lab range', () => {
    const row = {
      ...emptyWorksheetRow('free-t'),
      value: '12.4',
      unit: 'other',
      unitOther: 'ng/L',
      range: '8.7-25.1',
    }
    expect(parseWorksheetDraft(JSON.stringify({ rows: [row], symptoms: '', goal: '', when: '' }))?.rows).toEqual([row])
  })
})

describe('worksheet units', () => {
  it('offers the three free testosterone reporting units and does not preselect one', () => {
    expect(reportingUnits('free-t')).toEqual(['pg/mL', 'ng/dL', 'pmol/L'])
    expect(emptyWorksheetRow('free-t').unit).toBe('')
  })

  it('prints the entered value, unit and range without converting or flagging', () => {
    const row = {
      ...emptyWorksheetRow('free-t'),
      value: '8.2',
      unit: 'pg/mL',
      range: '5.0-21.0',
      flag: '' as const,
    }
    expect(formatWorksheetResult(row)).toBe('8.2 pg/mL range 5.0-21.0')
    expect(printedUnit({ ...row, unitNeedsConfirm: true })).toBe('please confirm')
  })
})
