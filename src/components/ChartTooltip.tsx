import { formatMoney } from '../domain/finance'

interface Row {
  name?: string | number
  value?: number | string | readonly (number | string)[]
  color?: string
  dataKey?: string | number | ((obj: unknown) => unknown)
}

interface Props {
  active?: boolean
  label?: string | number
  payload?: readonly Row[]
  labelFormatter?: (label: string) => string
}

/** Tooltip de Recharts con la tipografía y los colores de la app. */
export function ChartTooltip({ active, payload, label, labelFormatter }: Props) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm shadow-lg">
      <p className="mb-1 font-medium">{labelFormatter ? labelFormatter(String(label)) : label}</p>
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="flex items-center gap-2 text-ink-2">
          <span className="size-2.5 rounded-sm" style={{ background: p.color }} aria-hidden />
          {p.name}
          <span className="tabular ml-auto pl-4 font-medium text-ink">{formatMoney(Number(p.value))}</span>
        </p>
      ))}
    </div>
  )
}
