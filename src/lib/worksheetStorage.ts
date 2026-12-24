import { MARKERS_BY_ID } from '../data/markers'

export const WORKSHEET_STORAGE_KEY = 'hp_worksheet_v1'
export const OTHER_UNIT = 'other'

export interface WorksheetRow {
  markerId: string
  value: string
  flag: '' | 'low' | 'high' | 'ok'
  unit: string
  unitOther: string
  range: string
  unitNeedsConfirm: boolean
}

interface WorksheetDraft {
  rows: WorksheetRow[]
  symptoms: string
  goal: string
  when: string
}

export function emptyWorksheetRow(markerId: string): WorksheetRow {
  return {
    markerId,
    value: '',
    flag: '',
    unit: '',
    unitOther: '',
    range: '',
    unitNeedsConfirm: false,
  }
}

export function reportingUnits(markerId: string): string[] {
  if (markerId === 'free-t') return ['pg/mL', 'ng/dL', 'pmol/L']
  const unit = MARKERS_BY_ID[markerId]?.units
  return unit ? [unit] : []
}

export function printedUnit(row: Pick<WorksheetRow, 'unit' | 'unitOther' | 'unitNeedsConfirm'>): string {
  if (row.unitNeedsConfirm) return 'please confirm'
  if (row.unit === OTHER_UNIT) return row.unitOther
  return row.unit
}

export function formatWorksheetResult(row: WorksheetRow): string {
  const unit = printedUnit(row)
  const range = row.range.trim()
  return [row.value, unit, range ? `range ${range}` : ''].filter(Boolean).join(' ')
}

function isFlag(value: unknown): value is WorksheetRow['flag'] {
  return value === '' || value === 'low' || value === 'high' || value === 'ok'
}

function normalizeRow(value: unknown): WorksheetRow | null {
  if (value === null || typeof value !== 'object') return null
  const row = value as Partial<WorksheetRow>
  if (
    typeof row.markerId !== 'string' ||
    !Object.prototype.hasOwnProperty.call(MARKERS_BY_ID, row.markerId) ||
    typeof row.value !== 'string' ||
    !isFlag(row.flag)
  ) {
    return null
  }

  const hasUnitField = Object.prototype.hasOwnProperty.call(row, 'unit')
  return {
    markerId: row.markerId,
    value: row.value,
    flag: row.flag,
    unit: typeof row.unit === 'string' ? row.unit : '',
    unitOther: typeof row.unitOther === 'string' ? row.unitOther : '',
    range: typeof row.range === 'string' ? row.range : '',
    unitNeedsConfirm: row.unitNeedsConfirm === true || !hasUnitField,
  }
}

export function parseWorksheetDraft(raw: string | null): WorksheetDraft | null {
  if (raw === null) return null
  try {
    const saved = JSON.parse(raw) as Partial<WorksheetDraft> | null
    if (!saved || !Array.isArray(saved.rows)) return null
    return {
      rows: saved.rows.flatMap((row) => {
        const normalized = normalizeRow(row)
        return normalized ? [normalized] : []
      }),
      symptoms: typeof saved.symptoms === 'string' ? saved.symptoms : '',
      goal: typeof saved.goal === 'string' ? saved.goal : '',
      when: typeof saved.when === 'string' ? saved.when : '',
    }
  } catch {
    return null
  }
}
