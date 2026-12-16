import { describe, expect, it } from 'vitest'
import { fromCsv, toCsv } from './csv'
import type { Transaction } from './types'

describe('CSV', () => {
  it('exporta e importa sin perder datos, incluso con comas y comillas', () => {
    const original: Transaction[] = [
      { id: '1', type: 'expense', amount: 1500, category: 'Salidas', description: 'Pizza, cerveza y "postre"', date: '2027-03-01' },
      { id: '2', type: 'income', amount: 900000, category: 'Sueldo', description: 'Sueldo', date: '2027-03-01' },
    ]

    const { transactions, errors } = fromCsv(toCsv(original))

    expect(errors).toEqual([])
    expect(transactions).toEqual(original.map(({ id: _id, ...rest }) => rest))
  })

  it('informa las filas inválidas y conserva las válidas', () => {
    const csv = [
      'fecha,tipo,categoria,descripcion,monto',
      '2027-03-01,gasto,Salidas,Cine,5000',
      '01/03/2027,gasto,Salidas,Cine,5000',
      '2027-03-01,otro,Salidas,Cine,5000',
      '2027-03-01,gasto,Salidas,Cine,-3',
    ].join('\n')

    const { transactions, errors } = fromCsv(csv)

    expect(transactions).toHaveLength(1)
    expect(errors).toEqual(['Fila 3: fecha inválida', 'Fila 4: el tipo debe ser "ingreso" o "gasto"', 'Fila 5: monto inválido'])
  })
})
