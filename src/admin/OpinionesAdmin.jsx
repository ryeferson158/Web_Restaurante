import { useMemo } from 'react'
import { useOpiniones } from '../hooks/useOpiniones.js'

export default function OpinionesAdmin() {
  const { opiniones, cargando, error, recargar } = useOpiniones()

  const resumen = useMemo(() => {
    const total = opiniones.length
    if (total === 0) return { total, promedio: 0, sinAyuda: 0 }
    const suma = opiniones.reduce((acc, o) => acc + o.puntuacion, 0)
    const sinAyuda = opiniones.filter((o) => o.sinAyuda).length
    return { total, promedio: suma / total, sinAyuda: Math.round((sinAyuda / total) * 100) }
  }, [opiniones])

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h2 className="fw-bold mb-0">Opiniones de usabilidad</h2>
          <p className="text-muted">Lo que opinan los clientes sobre la facilidad de reservar.</p>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={recargar}>
          <i className="bi bi-arrow-repeat me-1"></i>Actualizar
        </button>
      </div>

      {cargando && <div className="text-muted" role="status">Cargando opiniones...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!cargando && !error && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card border-0 p-3 h-100">
                <div className="small fw-semibold text-muted text-uppercase">Opiniones recibidas</div>
                <div className="display-6 fw-bold">{resumen.total}</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card border-0 p-3 h-100">
                <div className="small fw-semibold text-muted text-uppercase">Puntuación promedio</div>
                <div className="display-6 fw-bold text-warning">
                  {resumen.total ? resumen.promedio.toFixed(1) : '-'}<small className="fs-6 text-muted"> / 5</small>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card border-0 p-3 h-100">
                <div className="small fw-semibold text-muted text-uppercase">Reservaron sin ayuda</div>
                <div className="display-6 fw-bold text-success">{resumen.total ? `${resumen.sinAyuda}%` : '-'}</div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm border-0 p-3">
            {opiniones.length === 0 ? (
              <p className="text-muted mb-0">Todavía no hay opiniones. Aparecerán cuando los clientes llenen la encuesta en /reservar.</p>
            ) : (
              <ul className="list-group list-group-flush">
                {opiniones.map((o) => (
                  <li className="list-group-item px-0" key={o.id}>
                    <div className="d-flex justify-content-between">
                      <strong>{o.nombre}</strong>
                      <span className="text-warning" aria-label={`${o.puntuacion} de 5`}>
                        {'★'.repeat(o.puntuacion)}{'☆'.repeat(5 - o.puntuacion)}
                      </span>
                    </div>
                    <div className="small text-muted">
                      {o.fecha} · {o.sinAyuda ? 'Reservó sin ayuda' : 'Tuvo dificultades'}
                    </div>
                    {o.comentario && <div className="mt-1">{o.comentario}</div>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}