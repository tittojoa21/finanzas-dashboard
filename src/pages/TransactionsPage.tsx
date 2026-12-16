import { useMemo, useRef, useState } from 'react'
import { Modal } from '../components/Modal'
import { IconDownload, IconPlus, IconUpload } from '../components/Icons'
import { TransactionForm } from '../components/TransactionForm'
import { TransactionTable } from '../components/TransactionTable'
import { fromCsv, toCsv } from '../domain/csv'
import {
  filterTransactions, formatMoney, formatMonthLong, monthOf, sortTransactions, summarize,
  type SortKey, type TransactionFilters,
} from '../domain/finance'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type Transaction } from '../domain/types'
import { useFinance } from '../state/useFinance'

export function TransactionsPage() {
  const { transactions, addTransaction, updateTransaction, removeTransaction, importTransactions, resetToSample, clearAll } = useFinance()
  const [filters, setFilters] = useState<TransactionFilters>({ month: 'all', type: 'all', category: 'all', search: '' })
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'date', dir: 'desc' })
  const [editing, setEditing] = useState<Transaction | 'new' | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const months = useMemo(() => [...new Set(transactions.map((t) => monthOf(t.date)))].sort().reverse(), [transactions])
  const visible = useMemo(
    () => sortTransactions(filterTransactions(transactions, filters), sort.key, sort.dir),
    [transactions, filters, sort],
  )
  const totals = summarize(visible)

  const setFilter = <K extends keyof TransactionFilters>(key: K, value: TransactionFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: value }))

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }))

  const exportCsv = () => {
    const blob = new Blob([toCsv(visible)], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'movimientos.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importCsv = async (file: File) => {
    const { transactions: imported, errors } = fromCsv(await file.text())
    importTransactions(imported)
    setNotice(
      `Se importaron ${imported.length} movimientos.` + (errors.length ? ` ${errors.length} filas con errores: ${errors.slice(0, 3).join('; ')}` : ''),
    )
  }

  const remove = (t: Transaction) => {
    if (confirm(`¿Eliminar "${t.description}" por ${formatMoney(t.amount)}?`)) removeTransaction(t.id)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Movimientos</h1>
          <p className="text-sm text-ink-2">{transactions.length} movimientos registrados.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => fileInput.current?.click()}><IconUpload />Importar CSV</button>
          <button className="btn-ghost" onClick={exportCsv} disabled={visible.length === 0}><IconDownload />Exportar</button>
          <button className="btn-primary" onClick={() => setEditing('new')}><IconPlus />Nuevo movimiento</button>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void importCsv(file)
              e.target.value = ''
            }}
          />
        </div>
      </div>

      {notice && (
        <div role="status" className="flex items-start justify-between gap-4 rounded-lg border border-line bg-surface-2 px-4 py-3 text-sm">
          {notice}
          <button className="text-ink-2 hover:text-ink" onClick={() => setNotice(null)} aria-label="Cerrar aviso">✕</button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="search">
        <div>
          <label htmlFor="f-search" className="field-label">Buscar</label>
          <input id="f-search" className="field" placeholder="Ej: supermercado" value={filters.search} onChange={(e) => setFilter('search', e.target.value)} />
        </div>
        <div>
          <label htmlFor="f-month" className="field-label">Mes</label>
          <select id="f-month" className="field" value={filters.month} onChange={(e) => setFilter('month', e.target.value)}>
            <option value="all">Todos</option>
            {months.map((m) => <option key={m} value={m}>{formatMonthLong(m)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-type" className="field-label">Tipo</label>
          <select
            id="f-type"
            className="field"
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value as TransactionFilters['type'], category: 'all' }))}
          >
            <option value="all">Todos</option>
            <option value="income">Ingresos</option>
            <option value="expense">Gastos</option>
          </select>
        </div>
        <div>
          <label htmlFor="f-category" className="field-label">Categoría</label>
          <select id="f-category" className="field" value={filters.category} onChange={(e) => setFilter('category', e.target.value)}>
            <option value="all">Todas</option>
            {(filters.type === 'income' ? INCOME_CATEGORIES : filters.type === 'expense' ? EXPENSE_CATEGORIES : [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]).map(
              (c) => <option key={c}>{c}</option>,
            )}
          </select>
        </div>
      </div>

      <p className="tabular text-sm text-ink-2">
        {visible.length} resultados · Ingresos <span className="text-ink">{formatMoney(totals.income)}</span> · Gastos{' '}
        <span className="text-ink">{formatMoney(totals.expense)}</span> · Balance{' '}
        <span className={totals.balance < 0 ? 'text-critical' : 'text-ink'}>{formatMoney(totals.balance)}</span>
      </p>

      <TransactionTable
        transactions={visible}
        sort={sort}
        onSort={toggleSort}
        onEdit={setEditing}
        onDelete={remove}
      />

      <div className="flex flex-wrap gap-2 border-t border-line pt-6 text-sm">
        <button className="btn-ghost" onClick={() => confirm('¿Reemplazar todo por los datos de ejemplo?') && resetToSample()}>
          Restablecer datos de ejemplo
        </button>
        <button className="btn-ghost hover:text-critical" onClick={() => confirm('¿Borrar todos los movimientos y presupuestos?') && clearAll()}>
          Borrar todo
        </button>
      </div>

      <Modal title={editing === 'new' ? 'Nuevo movimiento' : 'Editar movimiento'} open={editing !== null} onClose={() => setEditing(null)}>
        <TransactionForm
          initial={editing && editing !== 'new' ? editing : undefined}
          onCancel={() => setEditing(null)}
          onSubmit={(draft) => {
            if (editing && editing !== 'new') updateTransaction({ ...draft, id: editing.id })
            else addTransaction(draft)
            setEditing(null)
          }}
        />
      </Modal>
    </div>
  )
}
