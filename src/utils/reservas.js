// Horario y duración de las reservas
export const APERTURA = '09:00'
export const CIERRE = '22:00'
export const INTERVALO_MIN = 30
export const DURACION_MIN = 90

// Convierte "13:30" a minutos desde las 00:00
export function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

// Convierte minutos a formato "13:30"
export function aHora(minutos) {
  const h = String(Math.floor(minutos / 60)).padStart(2, '0')
  const m = String(minutos % 60).padStart(2, '0')
  return `${h}:${m}`
}

// Hora en que termina una reserva
export function horaFin(hora) {
  return aHora(aMinutos(hora) + DURACION_MIN)
}

// Horas de llegada disponibles durante el día
export function generarHorarios() {
  const lista = []
  for (let min = aMinutos(APERTURA); min + DURACION_MIN <= aMinutos(CIERRE); min += INTERVALO_MIN) {
    lista.push(aHora(min))
  }
  return lista
}

// Fecha en formato AAAA-MM-DD (0 = hoy)
export function fechaISO(offsetDias = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDias)
  const anio = d.getFullYear()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

// Fecha legible para mostrar en pantalla
export function formatearFecha(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('es-PE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

// Indica si dos horas de reserva se superponen
function seCruzan(horaA, horaB) {
  const a = aMinutos(horaA)
  const b = aMinutos(horaB)
  return a < b + DURACION_MIN && b < a + DURACION_MIN
}

// Indica si la mesa ya está ocupada en esa fecha y hora
export function hayConflicto(reservas, { fecha, hora, mesa }) {
  return reservas.some(
    (r) =>
      r.estado !== 'Cancelada' &&
      r.fecha === fecha &&
      Number(r.mesa) === Number(mesa) &&
      seCruzan(r.hora, hora)
  )
}

// Números de mesa ocupadas a una fecha y hora
export function mesasOcupadas(reservas, fecha, hora) {
  return reservas
    .filter((r) => r.estado !== 'Cancelada' && r.fecha === fecha && seCruzan(r.hora, hora))
    .map((r) => Number(r.mesa))
}

// Indica si queda alguna mesa libre con capacidad suficiente
export function horaDisponible(reservas, fecha, hora, personas, mesas) {
  const ocupadas = mesasOcupadas(reservas, fecha, hora)
  return mesas.some(
    (m) => m.estado === 'Disponible' && !ocupadas.includes(m.id) && m.capacidad >= Number(personas)
  )
}

// Indica si el adelanto ya fue verificado
export function pagoVerificado(reserva) {
  return !reserva.pago || reserva.pago.estado === 'Verificado'
}

// Indica si la hora ya pasó
export function horaPasada(fecha, hora) {
  if (fecha !== fechaISO(0)) return false
  const ahora = new Date()
  return aMinutos(hora) <= ahora.getHours() * 60 + ahora.getMinutes()
}

// Indica si ya terminó el tiempo de la reserva
export function reservaTerminada(reserva, ahora = new Date()) {
  const [anio, mes, dia] = reserva.fecha.split('-').map(Number)
  const fin = new Date(anio, mes - 1, dia, 0, aMinutos(reserva.hora) + DURACION_MIN)
  return fin <= ahora
}

// Estado de la reserva según la hora actual
export function estadoActual(reserva, ahora = new Date()) {
  if (reserva.estado === 'Cancelada' || !reservaTerminada(reserva, ahora)) return reserva.estado
  return reserva.estado === 'Confirmada' ? 'Completada' : 'Vencida'
}

// Reservas activas de un día
export function reservasDelDia(reservas, fecha) {
  return reservas.filter((r) => r.fecha === fecha && r.estado !== 'Cancelada')
}

// Ordena de la más próxima a la más lejana
export function ordenarPorFecha(reservas) {
  return [...reservas].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
}