import { createContext } from 'react'
import type { Budget, Transaction } from '../domain/types'
import type { FinanceState } from './reducer'

export interface FinanceContextValue extends FinanceState {
  addTransaction: (t: Omit<Transaction, 'id'>) => void
  updateTransaction: (t: Transaction) => void
  removeTransaction: (id: string) => void
  importTransactions: (list: Omit<Transaction, 'id'>[]) => void
  setBudget: (b: Budget) => void
  removeBudget: (category: string) => void
  resetToSample: () => void
  clearAll: () => void
}

export const FinanceContext = createContext<FinanceContextValue | null>(null)
