import type { Transaction, TransactionType } from './types'

const HEADER = ['fecha', 'tipo', 'categoria', 'descripcion', 'monto'] as const

const escape = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value)

export function toCsv(transactions: Transaction[]): string {
  const rows = transactions.map((t) =>
    [t.date, t.type === 'income' ? 'ingreso' : 'gasto', t.category, t.description, String(t.amount)]
      .map(escape)
      .join(','),
  )
  return [HEADER.join(','), ...rows].join('\n')
}

/** Separa una línea CSV respetando comillas dobles. */
function parseLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"'
        i++
      } else if (ch === '"') quoted = false
      else cur += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out
}

export interface CsvResult {
  transactions: Omit<Transaction, 'id'>[]
  errors: string[]
}

export function fromCsv(text: string): CsvResult {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim() !== '')
  const transactions: Omit<Transaction, 'id'>[] = []
  const errors: string[] = []

  lines.slice(1).forEach((line, i) => {
    const row = i + 2
    const [date, tipo, category, description, monto] = parseLine(line)
    const amount = Number(monto)
    const type: TransactionType | null = tipo === 'ingreso' ? 'income' : tipo === 'gasto' ? 'expense' : null

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) errors.push(`Fila ${row}: fecha inválida`)
    else if (!type) errors.push(`Fila ${row}: el tipo debe ser "ingreso" o "gasto"`)
    else if (!Number.isFinite(amount) || amount <= 0) errors.push(`Fila ${row}: monto inválido`)
    else if (!category) errors.push(`Fila ${row}: falta la categoría`)
    else transactions.push({ date, type, category, description: description ?? '', amount })
  })

  return { transactions, errors }
}
