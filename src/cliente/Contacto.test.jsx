import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contacto from './Contacto.jsx'
import { enviarMensaje } from '../api/api.js'

jest.mock('../api/api.js', () => ({
  api: { get: jest.fn().mockResolvedValue({
    adelantoPorPersona: 10,
    metodosPago: ['Yape'],
    pago: { titular: 'Rincón', numero: '111' },
    contacto: { direccion: 'Av. Prueba 1', telefono: '123', correo: 'a@b.com', horario: '9 a 22' },
  }) },
  enviarMensaje: jest.fn(),
}))

test('el mensaje de contacto se envía a la base de datos y muestra los datos del restaurante', async () => {
  enviarMensaje.mockResolvedValue({ ok: true, mensaje: 'Recibimos tu mensaje' })
  render(<Contacto />)
  expect(await screen.findByText('Av. Prueba 1')).toBeInTheDocument()

  await userEvent.type(screen.getByLabelText(/nombres/i), 'Ana')
  await userEvent.type(screen.getByLabelText(/correo/i), 'ana@correo.com')
  await userEvent.type(screen.getByLabelText(/mensaje/i), 'Hola')
  await userEvent.click(screen.getByRole('button', { name: /enviar/i }))

  expect(enviarMensaje).toHaveBeenCalledWith({ nombre: 'Ana', correo: 'ana@correo.com', mensaje: 'Hola' })
  expect(await screen.findByText(/recibimos tu mensaje/i)).toBeInTheDocument()
})