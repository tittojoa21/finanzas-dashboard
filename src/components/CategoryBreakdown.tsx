import { formatMoney, formatPercent, type CategoryTotal } from '../domain/finance'

interface Props {
  title: string
  data: CategoryTotal[]
  color: string
  emptyText?: string
}

/** Barras horizontales ordenadas: comparar montos por categoría se lee mejor que en una torta. */
export function CategoryBreakdown({ title, data, color, emptyText = 'Sin movimientos este mes.' }: Props) {
  const max = data[0]?.total ?? 0

  return (
    <section className="card">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {data.length === 0 ? (
        <p className="text-sm text-ink-2">{emptyText}</p>
      ) : (
        <ul className="space-y-3">
          {data.map((c) => (
            <li key={c.category} className="group">
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span>{c.category}</span>
                <span className="tabular font-medium">
                  {formatMoney(c.total)}
                  <span className="ml-2 inline-block w-9 text-right text-xs font-normal text-ink-2">
                    {formatPercent(c.share)}
                  </span>
                </span>
              </div>
              <div className="h-2 rounded-full bg-surface-2">
                <div
                  className="h-2 rounded-full transition-[width,filter] duration-500 group-hover:brightness-110"
                  style={{ width: `${max > 0 ? (c.total / max) * 100 : 0}%`, background: color }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
