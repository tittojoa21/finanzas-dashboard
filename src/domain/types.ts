export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: string
  description: string
  /** Fecha en formato ISO `YYYY-MM-DD` (sin hora ni zona horaria). */
  date: string
}

export interface Budget {
  category: string
  limit: number
}

/** Mes en formato `YYYY-MM`. */
export type MonthKey = string

export const EXPENSE_CATEGORIES = [
  'Alquiler',
  'Supermercado',
  'Servicios',
  'Transporte',
  'Salidas',
  'Salud',
  'Educación',
  'Suscripciones',
  'Otros gastos',
] as const

export const INCOME_CATEGORIES = ['Sueldo', 'Freelance', 'Otros ingresos'] as const

export const categoriesFor = (type: TransactionType): readonly string[] =>
  type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
