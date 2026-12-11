import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioOpinion from './FormularioOpinion.jsx'

test('no deja enviar sin puntuación', async () => {
  const onEnviar = jest.fn()
  render(<FormularioOpinion onEnviar={onEnviar} />)
  await userEvent.click(screen.getByRole('button', { name: /enviar opinión/i }))
  expect(screen.getByRole('alert')).toHaveTextContent(/puntuación/i)
  expect(onEnviar).not.toHaveBeenCalled()
})

test('envía la puntuación, si pudo reservar sin ayuda y el comentario', async () => {
  const onEnviar = jest.fn().mockResolvedValue({ ok: true, mensaje: 'Gracias' })
  render(<FormularioOpinion onEnviar={onEnviar} />)

  await userEvent.click(screen.getByRole('button', { name: '4 de 5' }))
  await userEvent.click(screen.getByLabelText(/no, me costó/i))
  await userEvent.type(screen.getByLabelText(/qué mejorarías/i), 'El botón de pago')
  await userEvent.click(screen.getByRole('button', { name: /enviar opinión/i }))

  expect(onEnviar).toHaveBeenCalledWith({
    nombre: '',
    puntuacion: 4,
    sinAyuda: false,
    comentario: 'El botón de pago',
  })
  expect(await screen.findByText(/gracias por tu opinión/i)).toBeInTheDocument()
})

test('si el servidor falla muestra el error y deja reintentar', async () => {
  const onEnviar = jest.fn().mockResolvedValue({ ok: false, mensaje: 'Sin conexión' })
  render(<FormularioOpinion onEnviar={onEnviar} />)
  await userEvent.click(screen.getByRole('button', { name: '5 de 5' }))
  await userEvent.click(screen.getByRole('button', { name: /enviar opinión/i }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Sin conexión')
  expect(screen.getByRole('button', { name: /enviar opinión/i })).toBeEnabled()
})