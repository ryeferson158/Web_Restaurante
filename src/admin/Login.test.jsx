import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Login from './Login.jsx'

const mockIniciarSesion = jest.fn()
const mockNavegar = jest.fn()

jest.mock('../context/ReservasContext.jsx', () => ({
  useReservas: () => ({ iniciarSesion: mockIniciarSesion }),
}))
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavegar,
}))

const abrir = () => render(<MemoryRouter><Login /></MemoryRouter>)

beforeEach(() => jest.clearAllMocks())

test('con datos correctos entra al panel', async () => {
  mockIniciarSesion.mockResolvedValue({ ok: true })
  abrir()
  await userEvent.type(screen.getByLabelText('Usuario'), 'admin')
  await userEvent.type(screen.getByLabelText('Clave'), '1234')
  await userEvent.click(screen.getByRole('button', { name: /ingresar/i }))
  expect(mockIniciarSesion).toHaveBeenCalledWith('admin', '1234')
  expect(mockNavegar).toHaveBeenCalledWith('/admin')
})

test('con datos incorrectos muestra el error del servidor y no entra', async () => {
  mockIniciarSesion.mockResolvedValue({ ok: false, mensaje: 'Usuario o clave incorrectos.' })
  abrir()
  await userEvent.type(screen.getByLabelText('Usuario'), 'admin')
  await userEvent.type(screen.getByLabelText('Clave'), 'mala')
  await userEvent.click(screen.getByRole('button', { name: /ingresar/i }))
  expect(await screen.findByText('Usuario o clave incorrectos.')).toBeInTheDocument()
  expect(mockNavegar).not.toHaveBeenCalled()
})