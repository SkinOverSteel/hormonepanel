import { MARKERS_BY_ID } from '../data/markers'

export const WORKSHEET_STORAGE_KEY = 'hp_worksheet_v1'

export interface WorksheetRow {
  markerId: string
  value: string
  flag: '' | 'low' | 'high' | 'ok'
}

interface WorksheetDraft {
  rows: WorksheetRow[]
  symptoms: string
  goal: string
  when: string
}

function isRow(value: unknown): value is WorksheetRow {
  if (value === null || typeof value !== 'object') return false
  const row = value as Partial<WorksheetRow>
  return typeof row.markerId === 'string'
    && Object.prototype.hasOwnProperty.call(MARKERS_BY_ID, row.markerId)
    && typeof row.value === 'string'
    && (row.flag === '' || row.flag === 'low' || row.flag === 'high' || row.flag === 'ok')
}

export function parseWorksheetDraft(raw: string | null): WorksheetDraft | null {
  if (raw === null) return null
  try {
    const saved = JSON.parse(raw) as Partial<WorksheetDraft> | null
    if (!saved || !Array.isArray(saved.rows)) return null
    return {
      rows: saved.rows.filter(isRow),
      symptoms: typeof saved.symptoms === 'string' ? saved.symptoms : '',
      goal: typeof saved.goal === 'string' ? saved.goal : '',
      when: typeof saved.when === 'string' ? saved.when : '',
    }
  } catch {
    return null
  }
}
