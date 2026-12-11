import { useMemo, useState } from 'react'
import { useReservas } from '../context/ReservasContext.jsx'
import { calcularReporte, nombreEstado, rangoPredefinido } from '../utils/reportes.js'
import { formatearFecha } from '../utils/reservas.js'

const soles = (n) => `S/ ${n.toFixed(2)}`

// Reporte de reservas por periodo; se imprime o guarda como PDF desde el navegador
export default function Reportes() {
  const { reservas, mesas } = useReservas()
  const [rango, setRango] = useState(() => rangoPredefinido('30dias'))

  const reporte = useMemo(
    () => calcularReporte(reservas, mesas, rango.desde, rango.hasta),
    [reservas, mesas, rango]
  )

  const tarjetas = [
    { titulo: 'Reservas', valor: reporte.total, icono: 'bi-journal-text', badge: 'bg-light text-secondary', color: 'text-dark' },
    { titulo: 'Personas esperadas', valor: reporte.personas, icono: 'bi-people', badge: 'bg-success-subtle text-success-emphasis', color: 'text-success' },
    { titulo: 'Adelantos verificados', valor: soles(reporte.adelantosVerificados), icono: 'bi-cash-coin', badge: 'bg-warning-subtle text-warning-emphasis', color: 'text-warning' },
    { titulo: 'Por verificar', valor: soles(reporte.adelantosPorVerificar), icono: 'bi-hourglass-split', badge: 'bg-secondary-subtle text-secondary-emphasis', color: 'text-secondary' },
    { titulo: 'Anuladas', valor: reporte.anuladas, icono: 'bi-x-circle', badge: 'bg-danger-subtle text-danger-emphasis', color: 'text-danger' },
  ]

  return (
    <div>
      <p className="solo-imprimir">Periodo: {rango.desde || 'inicio'} al {rango.hasta || 'hoy'}</p>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Reportes</h2>
          <p className="text-muted mb-0">Resumen de reservas por periodo. Puedes imprimirlo o guardarlo como PDF.</p>
        </div>
        <button className="btn btn-primary fw-bold text-nowrap no-imprimir" onClick={() => window.print()}>
          <i className="bi bi-printer me-1"></i>Imprimir / guardar PDF
        </button>
      </div>

      <div className="card shadow-sm border-0 p-3 mb-4 no-imprimir">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-3">
            <label htmlFor="desde" className="form-label fw-bold small mb-1">Desde</label>
            <input id="desde" type="date" className="form-control" value={rango.desde}
              onChange={(e) => setRango({ ...rango, desde: e.target.value })} />
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="hasta" className="form-label fw-bold small mb-1">Hasta</label>
            <input id="hasta" type="date" className="form-control" value={rango.hasta}
              onChange={(e) => setRango({ ...rango, hasta: e.target.value })} />
          </div>
          <div className="col-md-6 d-flex flex-wrap gap-2">
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setRango(rangoPredefinido('proximos7'))}>Próximos 7 días</button>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setRango(rangoPredefinido('mes'))}>Este mes</button>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setRango(rangoPredefinido('30dias'))}>±30 días</button>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setRango({ desde: '', hasta: '' })}>Todo</button>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {tarjetas.map((t) => (
          <div className="col-6 col-xl" key={t.titulo}>
            <div className="card border-0 p-3 h-100">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small fw-semibold text-muted text-uppercase" style={{ fontSize: '0.72rem', letterSpacing: '0.04em' }}>
                  {t.titulo}
                </span>
                <span className={`badge ${t.badge} p-2`}><i className={`bi ${t.icono}`}></i></span>
              </div>
              <div className={`h2 fw-bold mb-0 ${t.color}`}>{t.valor}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-5">
          <div className="card shadow-sm border-0 p-3 h-100">
            <h5 className="fw-bold mb-3">Reservas por estado</h5>
            <table className="table align-middle mb-0">
              <thead className="table-dark"><tr><th>Estado</th><th className="text-end">Cantidad</th></tr></thead>
              <tbody>
                {reporte.porEstado.map((e) => (
                  <tr key={e.estado}><td>{nombreEstado(e.estado)}</td><td className="text-end">{e.cantidad}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="card shadow-sm border-0 p-3 h-100">
            <h5 className="fw-bold mb-3">Reservas por mesa</h5>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-dark"><tr><th>Mesa</th><th>Zona</th><th className="text-end">Reservas</th><th className="text-end">Personas</th></tr></thead>
                <tbody>
                  {reporte.porMesa.map((m) => (
                    <tr key={m.mesa}><td className="fw-bold">{m.mesa}</td><td>{m.zona}</td><td className="text-end">{m.reservas}</td><td className="text-end">{m.personas}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 p-3">
        <h5 className="fw-bold mb-3">Reservas por día</h5>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-dark"><tr><th>Fecha</th><th className="text-end">Reservas</th><th className="text-end">Personas</th></tr></thead>
            <tbody>
              {reporte.porDia.length === 0 && (
                <tr><td colSpan="3" className="text-center text-muted py-4">No hay reservas en este periodo.</td></tr>
              )}
              {reporte.porDia.map((d) => (
                <tr key={d.fecha}><td>{formatearFecha(d.fecha)}</td><td className="text-end">{d.reservas}</td><td className="text-end">{d.personas}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}