import type { Budget, MonthKey, Transaction, TransactionType } from './types'

// ---------- Fechas ----------

export const monthOf = (isoDate: string): MonthKey => isoDate.slice(0, 7)

export const toMonthKey = (d: Date): MonthKey =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

export const toIsoDate = (d: Date): string =>
  `${toMonthKey(d)}-${String(d.getDate()).padStart(2, '0')}`

/** Devuelve el mes desplazado `delta` meses (negativo = hacia atrás). */
export function shiftMonth(month: MonthKey, delta: number): MonthKey {
  const [y, m] = month.split('-').map(Number)
  return toMonthKey(new Date(y, m - 1 + delta, 1))
}

/** Los últimos `count` meses terminando en `last`, en orden cronológico. */
export const lastMonths = (last: MonthKey, count: number): MonthKey[] =>
  Array.from({ length: count }, (_, i) => shiftMonth(last, i - count + 1))

const monthOnlyFormatter = new Intl.DateTimeFormat('es-AR', { month: 'short' })
const longMonthFormatter = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' })

const monthDate = (month: MonthKey) => {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1)
}

/** Solo el mes abreviado ("ene", "feb"…), para ejes de gráficos. */
export const formatMonthShort = (month: MonthKey) => monthOnlyFormatter.format(monthDate(month)).replace('.', '')
export const formatMonthLong = (month: MonthKey) => {
  const s = longMonthFormatter.format(monthDate(month))
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

// ---------- Dinero ----------

const currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 })

export const formatMoney = (n: number) => currency.format(n)
export const formatCompact = (n: number) => `$${compact.format(n)}`
export const formatPercent = (ratio: number) => `${Math.round(ratio * 100)}%`

// ---------- Cálculos ----------

export interface Summary {
  income: number
  expense: number
  balance: number
  /** Porcentaje de los ingresos que se ahorró (0 si no hubo ingresos). */
  savingsRate: number
}

export function summarize(transactions: Transaction[]): Summary {
  let income = 0
  let expense = 0
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount
    else expense += t.amount
  }
  const balance = income - expense
  return { income, expense, balance, savingsRate: income > 0 ? balance / income : 0 }
}

export const inMonth = (transactions: Transaction[], month: MonthKey) =>
  transactions.filter((t) => monthOf(t.date) === month)

export interface MonthlyTotals extends Summary {
  month: MonthKey
}

export const monthlyTotals = (transactions: Transaction[], months: MonthKey[]): MonthlyTotals[] =>
  months.map((month) => ({ month, ...summarize(inMonth(transactions, month)) }))

export interface CategoryTotal {
  category: string
  total: number
  share: number
}

/** Total por categoría de un tipo de movimiento, de mayor a menor. */
export function totalsByCategory(transactions: Transaction[], type: TransactionType): CategoryTotal[] {
  const totals = new Map<string, number>()
  for (const t of transactions) {
    if (t.type === type) totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount)
  }
  const sum = [...totals.values()].reduce((a, b) => a + b, 0)
  return [...totals.entries()]
    .map(([category, total]) => ({ category, total, share: sum > 0 ? total / sum : 0 }))
    .sort((a, b) => b.total - a.total)
}

/** Variación relativa entre dos valores; `null` si no hay base para comparar. */
export const change = (current: number, previous: number): number | null =>
  previous === 0 ? null : (current - previous) / Math.abs(previous)

export type BudgetLevel = 'ok' | 'warning' | 'over'

export interface BudgetStatus extends Budget {
  spent: number
  ratio: number
  remaining: number
  level: BudgetLevel
}

export const WARNING_THRESHOLD = 0.8

export function budgetStatus(budgets: Budget[], monthTransactions: Transaction[]): BudgetStatus[] {
  const spent = new Map(totalsByCategory(monthTransactions, 'expense').map((c) => [c.category, c.total]))
  return budgets.map((b) => {
    const s = spent.get(b.category) ?? 0
    const ratio = b.limit > 0 ? s / b.limit : 0
    const level: BudgetLevel = ratio > 1 ? 'over' : ratio >= WARNING_THRESHOLD ? 'warning' : 'ok'
    return { ...b, spent: s, ratio, remaining: b.limit - s, level }
  })
}

// ---------- Filtros ----------

export interface TransactionFilters {
  month?: MonthKey | 'all'
  type?: TransactionType | 'all'
  category?: string | 'all'
  search?: string
}

const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function filterTransactions(transactions: Transaction[], f: TransactionFilters): Transaction[] {
  const q = f.search ? normalize(f.search.trim()) : ''
  return transactions.filter(
    (t) =>
      (!f.month || f.month === 'all' || monthOf(t.date) === f.month) &&
      (!f.type || f.type === 'all' || t.type === f.type) &&
      (!f.category || f.category === 'all' || t.category === f.category) &&
      (!q || normalize(`${t.description} ${t.category}`).includes(q)),
  )
}

export type SortKey = 'date' | 'amount'

export const sortTransactions = (list: Transaction[], key: SortKey, dir: 'asc' | 'desc') =>
  [...list].sort((a, b) => {
    const cmp = key === 'date' ? a.date.localeCompare(b.date) : a.amount - b.amount
    return dir === 'asc' ? cmp : -cmp
  })
