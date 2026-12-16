import { formatMonthLong, shiftMonth } from '../domain/finance'
import type { MonthKey } from '../domain/types'
import { IconChevron } from './Icons'

interface Props {
  value: MonthKey
  onChange: (m: MonthKey) => void
  max?: MonthKey
}

export function MonthPicker({ value, onChange, max }: Props) {
  const next = shiftMonth(value, 1)
  return (
    <div className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1" role="group" aria-label="Mes">
      <button className="btn-ghost px-2 py-1.5" onClick={() => onChange(shiftMonth(value, -1))} aria-label="Mes anterior">
        <IconChevron dir="left" />
      </button>
      <span className="min-w-36 text-center text-sm font-medium" aria-live="polite">
        {formatMonthLong(value)}
      </span>
      <button
        className="btn-ghost px-2 py-1.5"
        onClick={() => onChange(next)}
        disabled={max !== undefined && next > max}
        aria-label="Mes siguiente"
      >
        <IconChevron dir="right" />
      </button>
    </div>
  )
}
