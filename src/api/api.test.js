import { api, borrarToken, enviarOpinion, guardarToken } from './api.js'

const respuesta = (ok, estado, json) => Promise.resolve({ ok, status: estado, json: () => Promise.resolve(json) })

beforeEach(() => {
  borrarToken()
  global.fetch = jest.fn()
})

test('GET devuelve el JSON del servidor', async () => {
  fetch.mockReturnValue(respuesta(true, 200, [{ id: 1 }]))
  await expect(api.get('mesas.php')).resolves.toEqual([{ id: 1 }])
  expect(fetch.mock.calls[0][0]).toMatch(/mesas\.php$/)
})

test('envía el token del administrador en la cabecera X-Token', async () => {
  guardarToken('abc123')
  fetch.mockReturnValue(respuesta(true, 200, {}))
  await api.post('mesas.php', { nombre: 'Mesa 05' })
  const opciones = fetch.mock.calls[0][1]
  expect(opciones.headers['X-Token']).toBe('abc123')
  expect(opciones.method).toBe('POST')
  expect(opciones.body).toBe(JSON.stringify({ nombre: 'Mesa 05' }))
})

test('un error del servidor llega con su mensaje y su código', async () => {
  fetch.mockReturnValue(respuesta(false, 409, { mensaje: 'Mesa ocupada' }))
  await expect(api.post('reservas.php', {})).rejects.toMatchObject({ message: 'Mesa ocupada', estado: 409 })
})

test('si no hay conexión explica que hay que encender XAMPP', async () => {
  fetch.mockRejectedValue(new TypeError('Failed to fetch'))
  await expect(api.get('mesas.php')).rejects.toThrow(/XAMPP/)
})

test('enviarOpinion devuelve { ok } sin lanzar error', async () => {
  fetch.mockReturnValue(respuesta(true, 201, { ok: true }))
  await expect(enviarOpinion({ puntuacion: 5 })).resolves.toMatchObject({ ok: true })
  fetch.mockReturnValue(respuesta(false, 400, { mensaje: 'Elige una puntuación' }))
  await expect(enviarOpinion({})).resolves.toEqual({ ok: false, mensaje: 'Elige una puntuación' })
})