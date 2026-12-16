import { formatMoney, formatPercent, type BudgetStatus } from '../domain/finance'
import { IconAlert, IconCheck } from './Icons'

const LEVELS = {
  ok: { color: 'var(--status-good)', label: 'En rango', Icon: IconCheck },
  warning: { color: 'var(--status-warning)', label: 'Cerca del límite', Icon: IconAlert },
  over: { color: 'var(--status-critical)', label: 'Excedido', Icon: IconAlert },
} as const

/** Progreso de un presupuesto. El estado se comunica con color, ícono y texto (nunca solo color). */
export function BudgetBar({ budget }: { budget: BudgetStatus }) {
  const { color, label, Icon } = LEVELS[budget.level]

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-medium">{budget.category}</span>
        <span className="tabular text-ink-2">
          <span className="text-ink">{formatMoney(budget.spent)}</span> de {formatMoney(budget.limit)}
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-label={`${budget.category}: ${formatPercent(budget.ratio)} del presupuesto`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(Math.min(budget.ratio, 1) * 100)}
      >
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${Math.min(budget.ratio, 1) * 100}%`, background: color }}
        />
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-2">
        <Icon width={14} height={14} style={{ color }} />
        {label} · {formatPercent(budget.ratio)}
        <span className="ml-auto tabular">
          {budget.remaining >= 0
            ? `Quedan ${formatMoney(budget.remaining)}`
            : `Te pasaste ${formatMoney(-budget.remaining)}`}
        </span>
      </p>
    </div>
  )
}
