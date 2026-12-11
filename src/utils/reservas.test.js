import {
  aMinutos, estadoActual, generarHorarios, hayConflicto, horaFin, mesasOcupadas, ordenarPorFecha, pagoVerificado,
} from './reservas.js'

const reserva = (extra = {}) => ({ id: 1, fecha: '2030-05-10', hora: '13:00', mesa: 1, estado: 'Confirmada', ...extra })

describe('horarios', () => {
  test('la primera hora es 09:00 y la última es 20:30 (la reserva dura 1 h 30 min)', () => {
    const horas = generarHorarios()
    expect(horas[0]).toBe('09:00')
    expect(horas[horas.length - 1]).toBe('20:30')
    expect(horas).toContain('13:30')
  })

  test('aMinutos y horaFin', () => {
    expect(aMinutos('13:30')).toBe(810)
    expect(horaFin('13:00')).toBe('14:30')
  })
})

describe('hayConflicto (evita reservas duplicadas)', () => {
  const lista = [reserva()]

  test('detecta cruce si empieza antes de que termine la otra reserva', () => {
    expect(hayConflicto(lista, { fecha: '2030-05-10', hora: '14:00', mesa: 1 })).toBe(true)
  })

  test('a las 14:30 la mesa ya está libre', () => {
    expect(hayConflicto(lista, { fecha: '2030-05-10', hora: '14:30', mesa: 1 })).toBe(false)
  })

  test('otra mesa u otro día no chocan', () => {
    expect(hayConflicto(lista, { fecha: '2030-05-10', hora: '13:00', mesa: 2 })).toBe(false)
    expect(hayConflicto(lista, { fecha: '2030-05-11', hora: '13:00', mesa: 1 })).toBe(false)
  })

  test('una reserva cancelada libera la mesa', () => {
    expect(hayConflicto([reserva({ estado: 'Cancelada' })], { fecha: '2030-05-10', hora: '13:00', mesa: 1 })).toBe(false)
  })

  test('mesasOcupadas lista las mesas con cruce', () => {
    expect(mesasOcupadas([reserva(), reserva({ id: 2, mesa: 3 })], '2030-05-10', '13:30')).toEqual([1, 3])
  })
})

describe('estadoActual', () => {
  test('una confirmada pasa a Completada cuando termina su tiempo', () => {
    const r = reserva({ fecha: '2030-05-10', hora: '13:00' })
    expect(estadoActual(r, new Date(2030, 4, 10, 14, 0))).toBe('Confirmada')
    expect(estadoActual(r, new Date(2030, 4, 10, 14, 30))).toBe('Completada')
  })

  test('una pendiente que nadie aprobó pasa a Vencida', () => {
    expect(estadoActual(reserva({ estado: 'Pendiente' }), new Date(2030, 4, 11))).toBe('Vencida')
  })

  test('una cancelada sigue cancelada', () => {
    expect(estadoActual(reserva({ estado: 'Cancelada' }), new Date(2031, 0, 1))).toBe('Cancelada')
  })
})

test('ordenarPorFecha no modifica la lista original', () => {
  const original = [reserva({ id: 1, hora: '15:00' }), reserva({ id: 2, hora: '09:00' })]
  expect(ordenarPorFecha(original).map((r) => r.id)).toEqual([2, 1])
  expect(original[0].id).toBe(1)
})

test('pagoVerificado', () => {
  expect(pagoVerificado({ pago: { estado: 'Por verificar' } })).toBe(false)
  expect(pagoVerificado({ pago: { estado: 'Verificado' } })).toBe(true)
  expect(pagoVerificado({})).toBe(true)
})