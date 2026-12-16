import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './state/storage'

const renderEmpty = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions: [], budgets: [] }))
  window.location.hash = '#/movimientos'
  return render(<App />)
}

describe('App', () => {
  it('en la primera visita muestra el resumen con datos de ejemplo', async () => {
    window.location.hash = '#/'
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Resumen' })).toBeInTheDocument()
    expect(screen.getByText('Tasa de ahorro')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Gastos por categoría' })).toBeInTheDocument()
  })

  it('permite cargar un gasto y lo guarda en localStorage', async () => {
    const user = userEvent.setup()
    renderEmpty()

    await user.click(screen.getByRole('button', { name: /nuevo movimiento/i }))
    const dialog = screen.getByRole('dialog')
    await user.type(within(dialog).getByLabelText(/monto/i), '15000')
    await user.type(within(dialog).getByLabelText(/descripción/i), 'Cena de cumpleaños')
    await user.selectOptions(within(dialog).getByLabelText(/categoría/i), 'Salidas')
    await user.click(within(dialog).getByRole('button', { name: 'Agregar' }))

    const row = screen.getByRole('row', { name: /cena de cumpleaños/i })
    expect(within(row).getByText('Salidas')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).transactions).toHaveLength(1)
  })

  it('valida el formulario antes de guardar', async () => {
    const user = userEvent.setup()
    renderEmpty()

    await user.click(screen.getByRole('button', { name: /nuevo movimiento/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Agregar' }))

    expect(screen.getByText('Ingresá un monto mayor a 0.')).toBeInTheDocument()
    expect(screen.getByText('No hay movimientos con estos filtros.')).toBeInTheDocument()
  })
})
