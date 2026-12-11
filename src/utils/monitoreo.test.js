import { reportarError, _vaciarRecientes } from './monitoreo.js'

beforeEach(() => {
  _vaciarRecientes()
  global.fetch = jest.fn().mockResolvedValue({ ok: true })
})

test('envía el error al servidor con su mensaje y origen', () => {
  reportarError(new Error('Falló algo'), 'ErrorBoundary')
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(fetch.mock.calls[0][0]).toMatch(/errores\.php$/)
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ mensaje: 'Falló algo', origen: 'ErrorBoundary' })
})

test('no repite el aviso del mismo error en pocos segundos', () => {
  reportarError(new Error('Repetido'))
  reportarError(new Error('Repetido'))
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('acepta textos y valores raros sin lanzar errores', () => {
  expect(() => reportarError('solo texto')).not.toThrow()
  expect(() => reportarError(undefined)).not.toThrow()
})

test('si el servidor está apagado o fetch falla, no rompe la aplicación', () => {
  fetch.mockRejectedValue(new Error('sin red'))
  expect(() => reportarError(new Error('Otro error'))).not.toThrow()
  fetch.mockImplementation(() => { throw new Error('boom') })
  expect(() => reportarError(new Error('Uno más'))).not.toThrow()
})