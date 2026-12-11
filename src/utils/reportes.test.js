import { calcularReporte, nombreEstado } from './reportes.js'

const mesas = [{ id: 1, nombre: 'Mesa 01', zona: 'Salón' }, { id: 2, nombre: 'Mesa 02', zona: 'Terraza' }]
const r = (id, fecha, mesa, personas, estado, pagoEstado = 'Verificado') => ({
  id, fecha, mesa, personas, estado, pago: { monto: personas * 10, estado: pagoEstado },
})
const reservas = [
  r(1, '2030-01-01', 1, 2, 'Confirmada'),
  r(2, '2030-01-01', 2, 4, 'Pendiente', 'Por verificar'),
  r(3, '2030-01-02', 1, 3, 'Cancelada'),
  r(4, '2030-02-01', 1, 5, 'Confirmada'),
]

test('cuenta reservas, personas y anuladas dentro del rango', () => {
  const rep = calcularReporte(reservas, mesas, '2030-01-01', '2030-01-31')
  expect(rep.total).toBe(3)
  expect(rep.anuladas).toBe(1)
  expect(rep.personas).toBe(6)
  expect(rep.promedioPersonas).toBe(3)
})

test('separa los adelantos verificados de los pendientes y no cuenta anuladas', () => {
  const rep = calcularReporte(reservas, mesas, '2030-01-01', '2030-01-31')
  expect(rep.adelantosVerificados).toBe(20)
  expect(rep.adelantosPorVerificar).toBe(40)
})

test('agrupa por día, por mesa y por estado', () => {
  const rep = calcularReporte(reservas, mesas, '2030-01-01', '2030-01-31')
  expect(rep.porDia).toEqual([{ fecha: '2030-01-01', reservas: 2, personas: 6 }])
  expect(rep.porMesa.find((m) => m.mesa === 'Mesa 01').reservas).toBe(1)
  expect(rep.porEstado.find((e) => e.estado === 'Cancelada').cantidad).toBe(1)
})

test('sin fechas toma todas las reservas y sin datos no divide entre cero', () => {
  expect(calcularReporte(reservas, mesas, '', '').total).toBe(4)
  expect(calcularReporte([], mesas, '', '').promedioPersonas).toBe(0)
})

test('nombreEstado muestra Anulada', () => {
  expect(nombreEstado('Cancelada')).toBe('Anulada')
})