import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { FinanceContext, type FinanceContextValue } from './financeContext'
import { financeReducer, type FinanceState } from './reducer'
import { loadState, sampleState, saveState } from './storage'

const newId = () => crypto.randomUUID()

export function FinanceProvider({ children, initialState }: { children: ReactNode; initialState?: FinanceState }) {
  const [state, dispatch] = useReducer(financeReducer, initialState, (init) => init ?? loadState())

  useEffect(() => saveState(state), [state])

  const value = useMemo<FinanceContextValue>(
    () => ({
      ...state,
      addTransaction: (t) => dispatch({ type: 'add', transaction: { ...t, id: newId() } }),
      updateTransaction: (t) => dispatch({ type: 'update', transaction: t }),
      removeTransaction: (id) => dispatch({ type: 'remove', id }),
      importTransactions: (list) => dispatch({ type: 'import', transactions: list.map((t) => ({ ...t, id: newId() })) }),
      setBudget: (budget) => dispatch({ type: 'setBudget', budget }),
      removeBudget: (category) => dispatch({ type: 'removeBudget', category }),
      resetToSample: () => dispatch({ type: 'replace', state: sampleState() }),
      clearAll: () => dispatch({ type: 'replace', state: { transactions: [], budgets: [] } }),
    }),
    [state],
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}
