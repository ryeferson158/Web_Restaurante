import { useReservas } from '../context/ReservasContext.jsx'

// Estado de carga y error de conexión
export default function EstadoConexion({ children }) {
  const { cargando, error, mesas, recargar } = useReservas()

  if (cargando) {
    return (
      <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center gap-3" role="status">
        <div className="spinner-border text-warning" aria-hidden="true"></div>
        <span className="text-muted">Cargando El Rincón del Gustito...</span>
      </div>
    )
  }

  if (error && mesas.length === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-3">
        <div className="card shadow p-4 text-center" style={{ maxWidth: 460 }}>
          <i className="bi bi-plug display-4 text-warning"></i>
          <h4 className="fw-bold mt-2">No pudimos conectar con el servidor</h4>
          <p className="text-muted">{error}</p>
          <button className="btn btn-warning fw-bold" onClick={recargar}>
            <i className="bi bi-arrow-repeat me-1"></i>Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {error && (
        <div className="alert alert-warning rounded-0 mb-0 py-2 text-center small" role="alert">
          Se perdió la conexión con el servidor. Los datos podrían estar desactualizados.
          <button className="btn btn-link btn-sm py-0" onClick={recargar}>Reintentar</button>
        </div>
      )}
      {children}
    </>
  )
}