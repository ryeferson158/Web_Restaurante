import { render, screen } from '@testing-library/react'
import BadgeEstado from './BadgeEstado.jsx'

test('una reserva Cancelada se muestra como "Anulada"', () => {
  render(<BadgeEstado estado="Cancelada" />)
  expect(screen.getByText('Anulada')).toHaveClass('bg-danger')
})

test('Confirmada usa el color verde', () => {
  render(<BadgeEstado estado="Confirmada" />)
  expect(screen.getByText('Confirmada')).toHaveClass('bg-success')
})