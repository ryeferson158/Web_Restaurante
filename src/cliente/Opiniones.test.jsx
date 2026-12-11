import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Opiniones from './Opiniones.jsx'
import { enviarOpinion } from '../api/api.js'

jest.mock('../api/api.js', () => ({ enviarOpinion: jest.fn() }))

test('el cliente puede enviar su opinión desde la página pública', async () => {
  enviarOpinion.mockResolvedValue({ ok: true, mensaje: 'Gracias' })
  render(<Opiniones />)
  expect(screen.getByRole('heading', { name: /tu opinión nos importa/i })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: '5 de 5' }))
  await userEvent.type(screen.getByLabelText(/qué mejorarías/i), 'Todo muy claro')
  await userEvent.click(screen.getByRole('button', { name: /enviar opinión/i }))

  expect(enviarOpinion).toHaveBeenCalledWith(expect.objectContaining({ puntuacion: 5, comentario: 'Todo muy claro' }))
  expect(await screen.findByText(/gracias por tu opinión/i)).toBeInTheDocument()
})