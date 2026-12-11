import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PromocionesAdmin from './PromocionesAdmin.jsx'
import { useReservas } from '../context/ReservasContext.jsx'

jest.mock('../context/ReservasContext.jsx', () => ({ useReservas: jest.fn() }))

const promo = { id: 3, nombre: 'Combo Familiar', precio: 150, descripcion: 'Dos platos al precio de uno', imagen: '/p.jpg' }
let contexto

beforeEach(() => {
  contexto = {
    promociones: [promo],
    agregarPromocion: jest.fn().mockResolvedValue({ ok: true }),
    editarPromocion: jest.fn().mockResolvedValue({ ok: true }),
    eliminarPromocion: jest.fn().mockResolvedValue({ ok: true }),
  }
  useReservas.mockReturnValue(contexto)
})

test('al confirmar, elimina la promoción', async () => {
  jest.spyOn(window, 'confirm').mockReturnValue(true)
  render(<PromocionesAdmin />)
  await userEvent.click(screen.getByRole('button', { name: /eliminar combo familiar/i }))
  expect(contexto.eliminarPromocion).toHaveBeenCalledWith(3)
})

test('"Añadir promoción" guarda una promoción nueva', async () => {
  render(<PromocionesAdmin />)
  await userEvent.click(screen.getByRole('button', { name: /añadir promoción/i }))
  const ventana = screen.getByRole('dialog')
  await userEvent.type(within(ventana).getByLabelText('Nombre'), 'Martes de ceviche')
  await userEvent.type(within(ventana).getByLabelText(/precio/i), '25')
  await userEvent.type(within(ventana).getByLabelText(/descripción/i), '2x1')
  await userEvent.click(within(ventana).getByRole('button', { name: /^agregar$/i }))
  expect(contexto.agregarPromocion).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Martes de ceviche', precio: 25 }))
})

test('"Editar" carga los datos de la promoción y guarda los cambios', async () => {
  render(<PromocionesAdmin />)
  await userEvent.click(screen.getByRole('button', { name: /editar combo familiar/i }))
  const ventana = screen.getByRole('dialog')
  const nombre = within(ventana).getByLabelText('Nombre')
  expect(nombre).toHaveValue('Combo Familiar')

  await userEvent.clear(nombre)
  await userEvent.type(nombre, 'Combo Familiar XL')
  await userEvent.click(within(ventana).getByRole('button', { name: /guardar cambios/i }))

  expect(contexto.editarPromocion).toHaveBeenCalledWith(3, expect.objectContaining({ nombre: 'Combo Familiar XL', precio: 150 }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})