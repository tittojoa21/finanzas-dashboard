import { describe, expect, it } from 'vitest'
import type { Transaction } from '../domain/types'
import { financeReducer, type FinanceState } from './reducer'

const t = (id: string, date: string): Transaction => ({ id, date, type: 'expense', amount: 1, category: 'Otros gastos', description: id })
const empty: FinanceState = { transactions: [], budgets: [] }

describe('financeReducer', () => {
  it('mantiene los movimientos ordenados por fecha descendente', () => {
    let s = financeReducer(empty, { type: 'add', transaction: t('a', '2027-01-05') })
    s = financeReducer(s, { type: 'add', transaction: t('b', '2027-01-20') })
    s = financeReducer(s, { type: 'add', transaction: t('c', '2027-01-01') })
    expect(s.transactions.map((x) => x.id)).toEqual(['b', 'a', 'c'])
  })

  it('edita y elimina por id', () => {
    let s = financeReducer(empty, { type: 'add', transaction: t('a', '2027-01-05') })
    s = financeReducer(s, { type: 'update', transaction: { ...t('a', '2027-01-05'), amount: 99 } })
    expect(s.transactions[0].amount).toBe(99)
    s = financeReducer(s, { type: 'remove', id: 'a' })
    expect(s.transactions).toEqual([])
  })

  it('crea o reemplaza presupuestos por categoría', () => {
    let s = financeReducer(empty, { type: 'setBudget', budget: { category: 'Salidas', limit: 100 } })
    s = financeReducer(s, { type: 'setBudget', budget: { category: 'Salidas', limit: 200 } })
    expect(s.budgets).toEqual([{ category: 'Salidas', limit: 200 }])
  })

  it('no muta el estado anterior', () => {
    const before = financeReducer(empty, { type: 'add', transaction: t('a', '2027-01-05') })
    financeReducer(before, { type: 'remove', id: 'a' })
    expect(before.transactions).toHaveLength(1)
  })
})
