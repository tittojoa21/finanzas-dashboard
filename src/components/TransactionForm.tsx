import { useState, type FormEvent } from 'react'
import { toIsoDate } from '../domain/finance'
import { validateDraft } from '../domain/validation'
import { categoriesFor, type Transaction, type TransactionType } from '../domain/types'

type Draft = Omit<Transaction, 'id'>

interface Props {
  initial?: Transaction
  onSubmit: (t: Draft) => void
  onCancel: () => void
}

export function TransactionForm({ initial, onSubmit, onCancel }: Props) {
  const [type, setType] = useState<TransactionType>(initial?.type ?? 'expense')
  const [category, setCategory] = useState(initial?.category ?? categoriesFor('expense')[0])
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [date, setDate] = useState(() => initial?.date ?? toIsoDate(new Date()))
  const [touched, setTouched] = useState(false)

  const errors = validateDraft({ amount, description, date })
  const visibleErrors = touched ? errors : {}

  const changeType = (t: TransactionType) => {
    setType(t)
    setCategory(categoriesFor(t)[0])
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (Object.keys(errors).length > 0) return
    onSubmit({ type, category, amount: Number(amount.replace(',', '.')), description: description.trim(), date })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <fieldset>
        <legend className="field-label">Tipo</legend>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-1">
          {(['expense', 'income'] as const).map((t) => (
            <label
              key={t}
              className={`cursor-pointer rounded-md py-1.5 text-center text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                type === t ? 'bg-surface text-ink shadow-sm' : 'text-ink-2'
              }`}
            >
              <input type="radio" name="type" value={t} checked={type === t} onChange={() => changeType(t)} className="sr-only" />
              {t === 'expense' ? 'Gasto' : 'Ingreso'}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="amount" className="field-label">Monto (ARS)</label>
          <input
            id="amount"
            className="field tabular"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-invalid={!!visibleErrors.amount}
            aria-describedby="amount-error"
            autoFocus
          />
          <p id="amount-error" className="mt-1 text-xs text-critical">{visibleErrors.amount}</p>
        </div>
        <div>
          <label htmlFor="date" className="field-label">Fecha</label>
          <input
            id="date"
            type="date"
            className="field"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={!!visibleErrors.date}
          />
          <p className="mt-1 text-xs text-critical">{visibleErrors.date}</p>
        </div>
      </div>

      <div>
        <label htmlFor="category" className="field-label">Categoría</label>
        <select id="category" className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categoriesFor(type).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description" className="field-label">Descripción</label>
        <input
          id="description"
          className="field"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={!!visibleErrors.description}
          aria-describedby="description-error"
          maxLength={80}
        />
        <p id="description-error" className="mt-1 text-xs text-critical">{visibleErrors.description}</p>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn-primary">{initial ? 'Guardar cambios' : 'Agregar'}</button>
      </div>
    </form>
  )
}
