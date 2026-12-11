import { useMensajes } from '../hooks/useMensajes.js'

// Mensajes que los clientes envían desde la página de contacto
export default function MensajesAdmin() {
  const { mensajes, cargando, error, recargar } = useMensajes()

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h2 className="fw-bold mb-0">Mensajes de contacto</h2>
          <p className="text-muted">Consultas enviadas desde la página Contacto.</p>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={recargar}>
          <i className="bi bi-arrow-repeat me-1"></i>Actualizar
        </button>
      </div>

      {cargando && <div className="text-muted" role="status">Cargando mensajes...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!cargando && !error && (
        <div className="card shadow-sm border-0 p-3">
          {mensajes.length === 0 ? (
            <p className="text-muted mb-0">Todavía no hay mensajes.</p>
          ) : (
            <ul className="list-group list-group-flush">
              {mensajes.map((m) => (
                <li className="list-group-item px-0" key={m.id}>
                  <div className="d-flex justify-content-between">
                    <strong>{m.nombre}</strong>
                    <span className="small text-muted">{m.fecha}</span>
                  </div>
                  <div className="small text-muted">{m.correo}</div>
                  <div className="mt-1">{m.mensaje}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}