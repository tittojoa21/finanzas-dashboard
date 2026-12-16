import { formatPercent } from '../domain/finance'

interface Props {
  label: string
  value: string
  /** Variación contra el mes anterior (0.1 = +10%). */
  delta?: number | null
  /** Si subir es bueno (ingresos) o malo (gastos). */
  higherIsBetter?: boolean
  swatch?: string
}

export function StatTile({ label, value, delta, higherIsBetter = true, swatch }: Props) {
  const hasDelta = delta !== undefined && delta !== null && Number.isFinite(delta)
  const good = hasDelta && (delta >= 0) === higherIsBetter

  return (
    <div className="card">
      <p className="flex items-center gap-2 text-sm text-ink-2">
        {swatch && <span className="size-2.5 rounded-sm" style={{ background: swatch }} aria-hidden />}
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
      {hasDelta && (
        <p className={`mt-1 text-xs font-medium ${good ? 'text-up' : 'text-critical'}`}>
          {delta >= 0 ? '▲' : '▼'} {formatPercent(Math.abs(delta))}{' '}
          <span className="font-normal text-ink-2">vs. mes anterior</span>
        </p>
      )}
    </div>
  )
}
