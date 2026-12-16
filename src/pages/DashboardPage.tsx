import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { BudgetBar } from '../components/BudgetBar'
import { CategoryBreakdown } from '../components/CategoryBreakdown'
import { IncomeExpenseChart } from '../components/IncomeExpenseChart'
import { MonthPicker } from '../components/MonthPicker'
import { StatTile } from '../components/StatTile'
import {
  budgetStatus, change, formatMoney, formatPercent, inMonth, lastMonths, monthlyTotals,
  shiftMonth, summarize, toMonthKey, totalsByCategory,
} from '../domain/finance'
import { useFinance } from '../state/useFinance'

export function DashboardPage() {
  const { transactions, budgets, resetToSample } = useFinance()
  const [currentMonth] = useState(() => toMonthKey(new Date()))
  const [params, setParams] = useSearchParams()
  const month = params.get('mes') ?? currentMonth
  const setMonth = (m: string) => setParams({ mes: m }, { replace: true })

  const view = useMemo(() => {
    const monthTx = inMonth(transactions, month)
    const summary = summarize(monthTx)
    const prev = summarize(inMonth(transactions, shiftMonth(month, -1)))
    return {
      summary,
      prev,
      history: monthlyTotals(transactions, lastMonths(month, 6)),
      expenses: totalsByCategory(monthTx, 'expense'),
      budgets: budgetStatus(budgets, monthTx),
    }
  }, [transactions, budgets, month])

  const { summary, prev } = view

  if (transactions.length === 0) {
    return (
      <div className="card mx-auto max-w-md py-12 text-center">
        <h1 className="text-xl font-semibold">Todavía no hay movimientos</h1>
        <p className="mt-2 text-sm text-ink-2">Cargá tu primer ingreso o gasto, o probá la app con datos de ejemplo.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/movimientos" className="btn-primary">Cargar movimientos</Link>
          <button className="btn-ghost" onClick={resetToSample}>Usar datos de ejemplo</button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Resumen</h1>
          <p className="text-sm text-ink-2">Cómo vienen tus finanzas este mes.</p>
        </div>
        <MonthPicker value={month} onChange={setMonth} max={currentMonth} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Ingresos" value={formatMoney(summary.income)} delta={change(summary.income, prev.income)} swatch="var(--series-income)" />
        <StatTile label="Gastos" value={formatMoney(summary.expense)} delta={change(summary.expense, prev.expense)} higherIsBetter={false} swatch="var(--series-expense)" />
        <StatTile label="Balance" value={formatMoney(summary.balance)} />
        <StatTile label="Tasa de ahorro" value={formatPercent(summary.savingsRate)} />
      </div>

      <IncomeExpenseChart data={view.history} selected={month} onSelect={setMonth} />

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryBreakdown title="Gastos por categoría" data={view.expenses} color="var(--series-expense)" />
        <section className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Presupuestos del mes</h2>
            <Link to="/presupuestos" className="text-sm text-accent hover:underline">Editar</Link>
          </div>
          {view.budgets.length === 0 ? (
            <p className="text-sm text-ink-2">No definiste presupuestos todavía.</p>
          ) : (
            <div className="space-y-5">
              {view.budgets.map((b) => <BudgetBar key={b.category} budget={b} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
