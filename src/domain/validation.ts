/** Valida los campos del formulario de movimientos. Devuelve un mensaje por campo con error. */
export function validateDraft(d: { amount: string; description: string; date: string }) {
  const errors: Partial<Record<'amount' | 'description' | 'date', string>> = {}
  const amount = Number(d.amount.replace(',', '.'))
  if (!d.amount.trim() || !Number.isFinite(amount) || amount <= 0) errors.amount = 'Ingresá un monto mayor a 0.'
  if (d.description.trim().length < 2) errors.description = 'Escribí una descripción corta.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) errors.date = 'Elegí una fecha.'
  return errors
}
