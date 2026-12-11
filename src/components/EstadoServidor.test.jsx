import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EstadoServidor from './EstadoServidor.jsx'
import { api } from '../api/api.js'

jest.mock('../api/api.js', () => ({ api: { get: jest.fn(), delete: jest.fn() } }))

const responder = ({ salud, errores }) =>
  api.get.mockImplementation((ruta) => {
    if (ruta === 'salud.php') return salud instanceof Error ? Promise.reject(salud) : Promise.resolve(salud)
    return Promise.resolve(errores)
  })

beforeEach(() => jest.clearAllMocks())

test('muestra "En línea" y el tiempo de respuesta', async () => {
  responder({ salud: { respuestaMs: 12 }, errores: { total: 0, errores: [] } })
  render(<EstadoServidor />)
  expect(await screen.findByText('En línea')).toBeInTheDocument()
  expect(screen.getByText('12 ms')).toBeInTheDocument()
})

test('muestra "Sin respuesta" y el motivo si el servidor está apagado', async () => {
  responder({ salud: new Error('MySQL apagado'), errores: { total: 0, errores: [] } })
  render(<EstadoServidor />)
  expect(await screen.findByText('Sin respuesta')).toBeInTheDocument()
  expect(screen.getByText('MySQL apagado')).toBeInTheDocument()
})

test('lista los errores recientes y permite limpiarlos', async () => {
  responder({
    salud: { respuestaMs: 5 },
    errores: { total: 1, errores: [{ id: 1, mensaje: 'x is undefined', pagina: '/carta', fecha: '2026-12-09 10:00:00' }] },
  })
  jest.spyOn(window, 'confirm').mockReturnValue(true)
  api.delete.mockResolvedValue({ ok: true })
  render(<EstadoServidor />)
  expect(await screen.findByText(/x is undefined/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /limpiar registro/i }))
  expect(api.delete).toHaveBeenCalledWith('errores.php')
})