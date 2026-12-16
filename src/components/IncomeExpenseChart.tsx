import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatMoney, formatMonthLong, formatMonthShort, type MonthlyTotals } from '../domain/finance'
import { ChartTooltip } from './ChartTooltip'

interface Props {
  data: MonthlyTotals[]
  selected: string
  onSelect: (month: string) => void
}

const SERIES = [
  { key: 'income', name: 'Ingresos', color: 'var(--series-income)' },
  { key: 'expense', name: 'Gastos', color: 'var(--series-expense)' },
] as const

export function IncomeExpenseChart({ data, selected, onSelect }: Props) {
  const [asTable, setAsTable] = useState(false)

  return (
    <section className="card" aria-labelledby="ie-title">
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 id="ie-title" className="font-semibold">Ingresos y gastos</h2>
        <ul className="flex gap-4 text-sm text-ink-2" aria-label="Referencias">
          {SERIES.map((s) => (
            <li key={s.key} className="flex items-center gap-2">
              <span className="size-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
              {s.name}
            </li>
          ))}
        </ul>
        <button className="btn-ghost ml-auto px-2 py-1 text-xs" onClick={() => setAsTable((v) => !v)}>
          {asTable ? 'Ver gráfico' : 'Ver tabla'}
        </button>
      </div>

      {asTable ? (
        <table className="tabular w-full text-sm">
          <thead className="text-left text-ink-2">
            <tr>
              <th className="py-2 font-medium">Mes</th>
              <th className="py-2 text-right font-medium">Ingresos</th>
              <th className="py-2 text-right font-medium">Gastos</th>
              <th className="py-2 text-right font-medium">Balance</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.month} className="border-t border-line">
                <td className="py-2">{formatMonthLong(d.month)}</td>
                <td className="py-2 text-right">{formatMoney(d.income)}</td>
                <td className="py-2 text-right">{formatMoney(d.expense)}</td>
                <td className={`py-2 text-right ${d.balance < 0 ? 'text-critical' : ''}`}>{formatMoney(d.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="h-72" role="img" aria-label="Gráfico de barras de ingresos y gastos de los últimos meses">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              barGap={2}
              barCategoryGap="28%"
              margin={{ top: 4, right: 4, bottom: 0, left: 4 }}
              onClick={(state) => {
                const label = state?.activeLabel
                if (label !== undefined) onSelect(String(label))
              }}
            >
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="month"
                tickFormatter={formatMonthShort}
                interval={0}
                tickLine={false}
                axisLine={{ stroke: 'var(--axis)' }}
                tick={({ x, y, payload }) => (
                  <text
                    x={x}
                    y={Number(y) + 14}
                    textAnchor="middle"
                    fontSize={12}
                    fill={payload.value === selected ? 'var(--ink)' : 'var(--ink-2)'}
                    fontWeight={payload.value === selected ? 600 : 400}
                  >
                    {formatMonthShort(payload.value)}
                  </text>
                )}
              />
              <YAxis
                tickFormatter={formatCompact}
                tickLine={false}
                axisLine={false}
                width={56}
                tick={{ fontSize: 12, fill: 'var(--ink-2)' }}
              />
              <Tooltip
                cursor={{ fill: 'var(--surface-2)' }}
                content={<ChartTooltip labelFormatter={formatMonthLong} />}
              />
              {SERIES.map((s) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.name}
                  fill={s.color}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  className="cursor-pointer"
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <p className="mt-2 text-xs text-ink-2">Hacé clic en un mes para ver su detalle.</p>
    </section>
  )
}
