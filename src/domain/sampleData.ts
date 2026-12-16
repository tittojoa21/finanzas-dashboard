import { shiftMonth, toMonthKey } from './finance'
import type { Budget, Transaction } from './types'

/** Generador pseudoaleatorio con semilla: los datos de ejemplo son siempre los mismos. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round = (n: number, to = 100) => Math.round(n / to) * to

/** Seis meses de movimientos realistas que terminan en el mes de `today`. */
export function generateSampleData(today = new Date()): Transaction[] {
  const rand = mulberry32(42)
  const between = (min: number, max: number) => min + rand() * (max - min)
  const current = toMonthKey(today)
  const list: Transaction[] = []
  let n = 0

  const add = (date: string, type: Transaction['type'], category: string, description: string, amount: number) => {
    if (date <= `${current}-${String(today.getDate()).padStart(2, '0')}`)
      list.push({ id: `demo-${++n}`, date, type, category, description, amount: round(amount) })
  }

  for (let i = 5; i >= 0; i--) {
    const month = shiftMonth(current, -i)
    const day = (d: number) => `${month}-${String(d).padStart(2, '0')}`
    const growth = 1 + (5 - i) * 0.025 // los precios suben un poco cada mes

    add(day(1), 'income', 'Sueldo', 'Sueldo', 1_150_000 * growth)
    if (rand() > 0.4) add(day(Math.floor(between(10, 25))), 'income', 'Freelance', 'Proyecto freelance', between(150_000, 420_000))

    add(day(2), 'expense', 'Alquiler', 'Alquiler departamento', 380_000 * growth)
    add(day(8), 'expense', 'Servicios', 'Luz', between(22_000, 38_000) * growth)
    add(day(10), 'expense', 'Servicios', 'Internet', 24_000 * growth)
    add(day(12), 'expense', 'Servicios', 'Gas', between(9_000, 26_000) * growth)
    add(day(5), 'expense', 'Suscripciones', 'Streaming', 11_000 * growth)
    add(day(5), 'expense', 'Suscripciones', 'Gimnasio', 35_000 * growth)
    add(day(15), 'expense', 'Educación', 'Cuota facultad', 95_000 * growth)

    for (const d of [3, 9, 16, 23, 28]) add(day(d), 'expense', 'Supermercado', 'Supermercado', between(28_000, 62_000) * growth)
    for (const d of [6, 13, 20, 27]) add(day(d), 'expense', 'Transporte', 'Carga SUBE / nafta', between(12_000, 30_000) * growth)

    const outings = Math.floor(between(2, 6))
    for (let k = 0; k < outings; k++)
      add(day(Math.floor(between(1, 28))), 'expense', 'Salidas', rand() > 0.5 ? 'Cena con amigos' : 'Cine y salida', between(15_000, 55_000))

    if (rand() > 0.5) add(day(Math.floor(between(1, 28))), 'expense', 'Salud', 'Farmacia', between(8_000, 40_000))
    if (rand() > 0.7) add(day(Math.floor(between(1, 28))), 'expense', 'Otros gastos', 'Regalo', between(20_000, 70_000))
  }

  return list.sort((a, b) => b.date.localeCompare(a.date))
}

export const sampleBudgets: Budget[] = [
  { category: 'Supermercado', limit: 230_000 },
  { category: 'Salidas', limit: 120_000 },
  { category: 'Transporte', limit: 90_000 },
  { category: 'Servicios', limit: 100_000 },
  { category: 'Suscripciones', limit: 50_000 },
]
