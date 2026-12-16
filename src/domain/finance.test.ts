import { describe, expect, it } from 'vitest'
import {
  budgetStatus, change, filterTransactions, lastMonths, monthlyTotals, shiftMonth, sortTransactions,
  summarize, totalsByCategory,
} from './finance'
import type { Transaction } from './types'

let id = 0
const tx = (p: Partial<Transaction>): Transaction => ({
  id: String(++id), type: 'expense', amount: 1000, category: 'Supermercado', description: 'Compra', date: '2027-03-10', ...p,
})

describe('fechas', () => {
  it('desplaza meses cruzando el año', () => {
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
  })

  it('devuelve los últimos N meses en orden', () => {
    expect(lastMonths('2027-02', 3)).toEqual(['2026-12', '2027-01', '2027-02'])
  })
})

describe('summarize', () => {
  it('calcula ingresos, gastos, balance y tasa de ahorro', () => {
    const s = summarize([tx({ type: 'income', amount: 1000 }), tx({ amount: 250 }), tx({ amount: 150 })])
    expect(s).toEqual({ income: 1000, expense: 400, balance: 600, savingsRate: 0.6 })
  })

  it('no divide por cero si no hubo ingresos', () => {
    expect(summarize([tx({ amount: 100 })]).savingsRate).toBe(0)
  })

  it('agrupa por mes incluyendo meses sin movimientos', () => {
    const totals = monthlyTotals([tx({ date: '2027-03-01', amount: 50 })], ['2027-02', '2027-03'])
    expect(totals.map((t) => t.expense)).toEqual([0, 50])
  })
})

describe('totalsByCategory', () => {
  it('suma por categoría, ordena de mayor a menor y calcula la participación', () => {
    const result = totalsByCategory(
      [tx({ category: 'Salidas', amount: 100 }), tx({ category: 'Alquiler', amount: 300 }), tx({ type: 'income', category: 'Sueldo', amount: 999 })],
      'expense',
    )
    expect(result).toEqual([
      { category: 'Alquiler', total: 300, share: 0.75 },
      { category: 'Salidas', total: 100, share: 0.25 },
    ])
  })
})

describe('change', () => {
  it('devuelve la variación relativa o null sin base', () => {
    expect(change(150, 100)).toBe(0.5)
    expect(change(50, 100)).toBe(-0.5)
    expect(change(10, 0)).toBeNull()
  })
})

describe('budgetStatus', () => {
  const budgets = [
    { category: 'Supermercado', limit: 1000 },
    { category: 'Salidas', limit: 1000 },
    { category: 'Transporte', limit: 1000 },
  ]
  const month = [
    tx({ category: 'Supermercado', amount: 500 }),
    tx({ category: 'Salidas', amount: 850 }),
    tx({ category: 'Transporte', amount: 1200 }),
  ]

  it('clasifica cada presupuesto según cuánto se gastó', () => {
    const levels = budgetStatus(budgets, month).map((b) => [b.category, b.level, b.remaining])
    expect(levels).toEqual([
      ['Supermercado', 'ok', 500],
      ['Salidas', 'warning', 150],
      ['Transporte', 'over', -200],
    ])
  })
})

describe('filtros y orden', () => {
  const list = [
    tx({ description: 'Café en la esquina', category: 'Salidas', date: '2027-03-02', amount: 10 }),
    tx({ description: 'Supermercado Día', date: '2027-02-20', amount: 30 }),
    tx({ type: 'income', category: 'Sueldo', description: 'Sueldo', date: '2027-03-01', amount: 20 }),
  ]

  it('combina mes, tipo y búsqueda sin distinguir acentos ni mayúsculas', () => {
    expect(filterTransactions(list, { month: '2027-03', type: 'expense' })).toHaveLength(1)
    expect(filterTransactions(list, { search: 'CAFE' })[0].description).toBe('Café en la esquina')
    expect(filterTransactions(list, { category: 'Sueldo' })).toHaveLength(1)
  })

  it('ordena por fecha o por monto', () => {
    expect(sortTransactions(list, 'amount', 'desc').map((t) => t.amount)).toEqual([30, 20, 10])
    expect(sortTransactions(list, 'date', 'asc')[0].date).toBe('2027-02-20')
  })
})
