import { formatDate, formatMoney, type SortKey } from '../domain/finance'
import type { Transaction } from '../domain/types'
import { IconEdit, IconTrash } from './Icons'

interface Props {
  transactions: Transaction[]
  sort: { key: SortKey; dir: 'asc' | 'desc' }
  onSort: (key: SortKey) => void
  onEdit: (t: Transaction) => void
  onDelete: (t: Transaction) => void
}

function SortHeader({ label, k, sort, onSort, align = 'left' }: {
  label: string
  k: SortKey
  sort: Props['sort']
  onSort: Props['onSort']
  align?: 'left' | 'right'
}) {
  const active = sort.key === k
  return (
    <th
      className={`px-4 py-3 font-medium ${align === 'right' ? 'text-right' : 'text-left'}`}
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button className="inline-flex items-center gap-1 hover:text-ink" onClick={() => onSort(k)}>
        {label}
        <span aria-hidden className={active ? 'text-ink' : 'opacity-0'}>{sort.dir === 'asc' ? '↑' : '↓'}</span>
      </button>
    </th>
  )
}

export function TransactionTable({ transactions, sort, onSort, onEdit, onDelete }: Props) {
  if (transactions.length === 0) {
    return <p className="card text-center text-sm text-ink-2">No hay movimientos con estos filtros.</p>
  }

  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="border-b border-line text-ink-2">
          <tr>
            <SortHeader label="Fecha" k="date" sort={sort} onSort={onSort} />
            <th className="px-4 py-3 text-left font-medium">Descripción</th>
            <th className="px-4 py-3 text-left font-medium">Categoría</th>
            <SortHeader label="Monto" k="amount" sort={sort} onSort={onSort} align="right" />
            <th className="px-4 py-3"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id} className="border-b border-line last:border-0 hover:bg-surface-2/60">
              <td className="tabular px-4 py-3 text-ink-2">{formatDate(t.date)}</td>
              <td className="px-4 py-3">{t.description}</td>
              <td className="px-4 py-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs">
                  <span
                    className="size-2 rounded-full"
                    style={{ background: t.type === 'income' ? 'var(--series-income)' : 'var(--series-expense)' }}
                    aria-hidden
                  />
                  {t.category}
                </span>
              </td>
              <td className={`tabular px-4 py-3 text-right font-medium ${t.type === 'income' ? 'text-up' : ''}`}>
                {t.type === 'income' ? '+' : '−'}
                {formatMoney(t.amount)}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <button className="btn-ghost p-1.5" onClick={() => onEdit(t)} aria-label={`Editar ${t.description}`}>
                    <IconEdit width={16} height={16} />
                  </button>
                  <button className="btn-ghost p-1.5 hover:text-critical" onClick={() => onDelete(t)} aria-label={`Eliminar ${t.description}`}>
                    <IconTrash width={16} height={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
