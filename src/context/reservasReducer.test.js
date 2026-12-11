import { estadoInicial, reservasReducer } from './reservasReducer.js'

test('CARGA_OK guarda los datos y termina la carga', () => {
  const nuevo = reservasReducer(estadoInicial, { type: 'CARGA_OK', datos: { mesas: [{ id: 1 }], reservas: [] } })
  expect(nuevo.cargando).toBe(false)
  expect(nuevo.error).toBeNull()
  expect(nuevo.mesas).toHaveLength(1)
})

test('CARGA_ERROR guarda el mensaje', () => {
  const nuevo = reservasReducer(estadoInicial, { type: 'CARGA_ERROR', mensaje: 'sin conexión' })
  expect(nuevo.error).toBe('sin conexión')
  expect(nuevo.cargando).toBe(false)
})

test('RESERVA_GUARDADA agrega y luego reemplaza sin duplicar', () => {
  let estado = reservasReducer(estadoInicial, { type: 'RESERVA_GUARDADA', item: { id: 7, estado: 'Pendiente' } })
  expect(estado.reservas).toHaveLength(1)
  estado = reservasReducer(estado, { type: 'RESERVA_GUARDADA', item: { id: 7, estado: 'Confirmada' } })
  expect(estado.reservas).toHaveLength(1)
  expect(estado.reservas[0].estado).toBe('Confirmada')
})

test('MESA_GUARDADA y MESA_ELIMINADA', () => {
  let estado = reservasReducer(estadoInicial, { type: 'MESA_GUARDADA', item: { id: 1, nombre: 'Mesa 01' } })
  estado = reservasReducer(estado, { type: 'MESA_GUARDADA', item: { id: 2, nombre: 'Mesa 02' } })
  expect(estado.mesas.map((m) => m.id)).toEqual([1, 2])
  estado = reservasReducer(estado, { type: 'MESA_ELIMINADA', id: 1 })
  expect(estado.mesas.map((m) => m.id)).toEqual([2])
})

test('SESION y AVISO', () => {
  let estado = reservasReducer(estadoInicial, { type: 'SESION', valor: true })
  expect(estado.autenticado).toBe(true)
  estado = reservasReducer(estado, { type: 'AVISO', tipo: 'success', texto: 'Listo' })
  expect(estado.aviso).toMatchObject({ tipo: 'success', texto: 'Listo' })
  estado = reservasReducer(estado, { type: 'AVISO_CERRAR' })
  expect(estado.aviso).toBeNull()
})

test('una acción desconocida no cambia el estado', () => {
  expect(reservasReducer(estadoInicial, { type: 'NADA' })).toBe(estadoInicial)
})

test('PLATO_GUARDADO y PLATO_ELIMINADO', () => {
  let estado = reservasReducer(estadoInicial, { type: 'PLATO_GUARDADO', item: { id: 1, nombre: 'Lomo' } })
  estado = reservasReducer(estado, { type: 'PLATO_GUARDADO', item: { id: 2, nombre: 'Causa' } })
  estado = reservasReducer(estado, { type: 'PLATO_ELIMINADO', id: 1 })
  expect(estado.platos.map((p) => p.id)).toEqual([2])
})

test('PROMOCION_GUARDADA y PROMOCION_ELIMINADA', () => {
  let estado = reservasReducer(estadoInicial, { type: 'PROMOCION_GUARDADA', item: { id: 5, nombre: 'Combo' } })
  expect(estado.promociones).toHaveLength(1)
  estado = reservasReducer(estado, { type: 'PROMOCION_ELIMINADA', id: 5 })
  expect(estado.promociones).toHaveLength(0)
})

test('CARGA_OK guarda el momento de la última actualización', () => {
  const nuevo = reservasReducer(estadoInicial, { type: 'CARGA_OK', datos: {} })
  expect(nuevo.actualizadoEn).toBeInstanceOf(Date)
})