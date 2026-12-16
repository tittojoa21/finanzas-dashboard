import { generateSampleData, sampleBudgets } from '../domain/sampleData'
import type { FinanceState } from './reducer'

export const STORAGE_KEY = 'finanzas:v1'

export const sampleState = (): FinanceState => ({ transactions: generateSampleData(), budgets: sampleBudgets })

/** Lee el estado guardado; si no hay nada (primera visita) arranca con datos de ejemplo. */
export function loadState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as FinanceState
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.budgets)) return parsed
    }
  } catch {
    // Datos corruptos: se descartan y se vuelve a los de ejemplo.
  }
  return sampleState()
}

export function saveState(state: FinanceState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Almacenamiento lleno o bloqueado: la app sigue funcionando en memoria.
  }
}
