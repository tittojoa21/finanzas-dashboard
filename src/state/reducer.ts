import type { Budget, Transaction } from '../domain/types'

export interface FinanceState {
  transactions: Transaction[]
  budgets: Budget[]
}

export type FinanceAction =
  | { type: 'add'; transaction: Transaction }
  | { type: 'update'; transaction: Transaction }
  | { type: 'remove'; id: string }
  | { type: 'import'; transactions: Transaction[] }
  | { type: 'setBudget'; budget: Budget }
  | { type: 'removeBudget'; category: string }
  | { type: 'replace'; state: FinanceState }

const byDateDesc = (a: Transaction, b: Transaction) => b.date.localeCompare(a.date)

export function financeReducer(state: FinanceState, action: FinanceAction): FinanceState {
  switch (action.type) {
    case 'add':
      return { ...state, transactions: [action.transaction, ...state.transactions].sort(byDateDesc) }
    case 'update':
      return {
        ...state,
        transactions: state.transactions
          .map((t) => (t.id === action.transaction.id ? action.transaction : t))
          .sort(byDateDesc),
      }
    case 'remove':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) }
    case 'import':
      return { ...state, transactions: [...action.transactions, ...state.transactions].sort(byDateDesc) }
    case 'setBudget': {
      const exists = state.budgets.some((b) => b.category === action.budget.category)
      return {
        ...state,
        budgets: exists
          ? state.budgets.map((b) => (b.category === action.budget.category ? action.budget : b))
          : [...state.budgets, action.budget],
      }
    }
    case 'removeBudget':
      return { ...state, budgets: state.budgets.filter((b) => b.category !== action.category) }
    case 'replace':
      return action.state
  }
}
