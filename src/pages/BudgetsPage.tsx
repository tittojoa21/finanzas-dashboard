import { useState, type FormEvent } from 'react'
import { BudgetBar } from '../components/BudgetBar'
import { IconTrash } from '../components/Icons'
import { budgetStatus, formatMonthLong, inMonth, toMonthKey } from '../domain/finance'
import { EXPENSE_CATEGORIES } from '../domain/types'
import { useFinance } from '../state/useFinance'

export function BudgetsPage() {
  const { budgets, transactions, setBudget, removeBudget } = useFinance()
  const [month] = useState(() => toMonthKey(new Date()))
  const status = budgetStatus(budgets, inMonth(transactions, month))
  const free = EXPENSE_CATEGORIES.filter((c) => !budgets.some((b) => b.category === c))

  const [category, setCategory] = useState<string>(free[0] ?? '')
  const [limit, setLimit] = useState('')
  const limitValue = Number(limit)
  const valid = category !== '' && Number.isFinite(limitValue) && limitValue > 0

  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    setBudget({ category, limit: limitValue })
    setLimit('')
    setCategory(free.find((c) => c !== category) ?? '')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Presupuestos</h1>
        <p className="text-sm text-ink-2">Límites mensuales por categoría · {formatMonthLong(month)}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="card space-y-6">
          {status.length === 0 && <p className="text-sm text-ink-2">Todavía no hay presupuestos. Creá el primero.</p>}
          {status.map((b) => (
            <div key={b.category} className="flex items-start gap-3">
              <div className="flex-1"><BudgetBar budget={b} /></div>
              <div className="flex items-center gap-1">
                <label className="sr-only" htmlFor={`limit-${b.category}`}>Límite de {b.category}</label>
                <input
                  id={`limit-${b.category}`}
                  className="field tabular w-28 py-1"
                  inputMode="numeric"
                  defaultValue={b.limit}
                  onBlur={(e) => {
                    const v = Number(e.target.value)
                    if (v > 0 && v !== b.limit) setBudget({ category: b.category, limit: v })
                    else e.target.value = String(b.limit)
                  }}
                />
                <button className="btn-ghost p-1.5 hover:text-critical" onClick={() => removeBudget(b.category)} aria-label={`Quitar presupuesto de ${b.category}`}>
                  <IconTrash width={16} height={16} />
                </button>
              </div>
            </div>
          ))}
        </section>

        <form onSubmit={add} className="card h-fit space-y-4">
          <h2 className="font-semibold">Nuevo presupuesto</h2>
          {free.length === 0 ? (
            <p className="text-sm text-ink-2">Ya hay un presupuesto para cada categoría.</p>
          ) : (
            <>
              <div>
                <label htmlFor="b-category" className="field-label">Categoría</label>
                <select id="b-category" className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {free.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="b-limit" className="field-label">Límite mensual (ARS)</label>
                <input id="b-limit" className="field tabular" inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value)} />
              </div>
              <button type="submit" className="btn-primary w-full justify-center" disabled={!valid}>Agregar presupuesto</button>
            </>
          )}
        </form>
      </div>
    </div>
  )
}
