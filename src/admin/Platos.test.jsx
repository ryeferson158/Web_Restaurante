import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Platos from './Platos.jsx'
import { useReservas } from '../context/ReservasContext.jsx'

jest.mock('../context/ReservasContext.jsx', () => ({ useReservas: jest.fn() }))

const plato = { id: 1, nombre: 'Lomo Saltado', categoria: 'Platos de Fondo', precio: 35, descripcion: 'x', imagen: '/a.jpg', disponible: true }
let contexto

beforeEach(() => {
  contexto = {
    platos: [plato],
    cambiarDisponibilidadPlato: jest.fn(),
    agregarPlato: jest.fn().mockResolvedValue({ ok: true }),
    editarPlato: jest.fn().mockResolvedValue({ ok: true }),
    eliminarPlato: jest.fn().mockResolvedValue({ ok: true }),
  }
  useReservas.mockReturnValue(contexto)
})

test('al confirmar, elimina el plato', async () => {
  jest.spyOn(window, 'confirm').mockReturnValue(true)
  render(<Platos />)
  await userEvent.click(screen.getByRole('button', { name: /eliminar lomo saltado/i }))
  expect(contexto.eliminarPlato).toHaveBeenCalledWith(1)
})

test('si cancela la confirmación, no elimina nada', async () => {
  jest.spyOn(window, 'confirm').mockReturnValue(false)
  render(<Platos />)
  await userEvent.click(screen.getByRole('button', { name: /eliminar lomo saltado/i }))
  expect(contexto.eliminarPlato).not.toHaveBeenCalled()
})

test('"Añadir plato" abre la ventana, guarda y la cierra', async () => {
  render(<Platos />)
  await userEvent.click(screen.getByRole('button', { name: /añadir plato/i }))
  const ventana = screen.getByRole('dialog')
  await userEvent.type(within(ventana).getByLabelText('Nombre'), 'Ceviche')
  await userEvent.type(within(ventana).getByLabelText(/precio/i), '30')
  await userEvent.type(within(ventana).getByLabelText(/descripción/i), 'Fresco')
  await userEvent.click(within(ventana).getByRole('button', { name: /^agregar$/i }))
  expect(contexto.agregarPlato).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Ceviche', precio: 30 }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('"Editar" abre la ventana con los datos del plato y guarda solo lo cambiado', async () => {
  render(<Platos />)
  await userEvent.click(screen.getByRole('button', { name: /editar lomo saltado/i }))
  const ventana = screen.getByRole('dialog')
  const precio = within(ventana).getByLabelText(/precio/i)
  expect(within(ventana).getByLabelText('Nombre')).toHaveValue('Lomo Saltado')
  expect(precio).toHaveValue(35)

  await userEvent.clear(precio)
  await userEvent.type(precio, '40')
  await userEvent.click(within(ventana).getByRole('button', { name: /guardar cambios/i }))

  expect(contexto.editarPlato).toHaveBeenCalledWith(1, {
    nombre: 'Lomo Saltado', categoria: 'Platos de Fondo', precio: 40, descripcion: 'x',
  })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})