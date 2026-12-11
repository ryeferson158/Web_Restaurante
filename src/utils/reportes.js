import { fechaISO } from './reservas.js'

export const ESTADOS_REPORTE = ['Pendiente', 'Confirmada', 'Completada', 'Vencida', 'Cancelada']
export const nombreEstado = (e) => (e === 'Cancelada' ? 'Anulada' : e)

// Rangos rápidos de fechas para el reporte
export function rangoPredefinido(tipo) {
  const hoy = new Date()
  if (tipo === 'mes') {
    const inicio = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-01`
    const fin = fechaISO(0).slice(0, 8) + String(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate()).padStart(2, '0')
    return { desde: inicio, hasta: fin }
  }
  if (tipo === 'proximos7') return { desde: fechaISO(0), hasta: fechaISO(6) }
  return { desde: fechaISO(-30), hasta: fechaISO(30) }
}

// Totales de reservas, personas y adelantos del periodo
export function calcularReporte(reservas, mesas, desde, hasta) {
  const lista = reservas.filter((r) => (!desde || r.fecha >= desde) && (!hasta || r.fecha <= hasta))
  const activas = lista.filter((r) => r.estado !== 'Cancelada')

  const porEstado = ESTADOS_REPORTE.map((estado) => ({
    estado,
    cantidad: lista.filter((r) => r.estado === estado).length,
  }))

  const sumar = (estadoPago) =>
    activas
      .filter((r) => r.pago && r.pago.estado === estadoPago)
      .reduce((total, r) => total + Number(r.pago.monto), 0)

  const porDiaMapa = {}
  activas.forEach((r) => {
    porDiaMapa[r.fecha] = porDiaMapa[r.fecha] || { fecha: r.fecha, reservas: 0, personas: 0 }
    porDiaMapa[r.fecha].reservas += 1
    porDiaMapa[r.fecha].personas += Number(r.personas)
  })
  const porDia = Object.values(porDiaMapa).sort((a, b) => a.fecha.localeCompare(b.fecha))

  const porMesa = mesas.map((m) => {
    const suyas = activas.filter((r) => Number(r.mesa) === m.id)
    return {
      mesa: m.nombre,
      zona: m.zona,
      reservas: suyas.length,
      personas: suyas.reduce((t, r) => t + Number(r.personas), 0),
    }
  })

  const totalActivas = activas.length
  return {
    desde,
    hasta,
    total: lista.length,
    anuladas: lista.length - totalActivas,
    personas: activas.reduce((t, r) => t + Number(r.personas), 0),
    promedioPersonas: totalActivas ? activas.reduce((t, r) => t + Number(r.personas), 0) / totalActivas : 0,
    adelantosVerificados: sumar('Verificado'),
    adelantosPorVerificar: sumar('Por verificar'),
    porEstado,
    porDia,
    porMesa,
  }
}