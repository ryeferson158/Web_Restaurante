import { memo, useCallback, useEffect, useState } from 'react'
import { api } from '../api/api.js'
import { useSalud } from '../hooks/useSalud.js'

function EstadoServidor() {
  const salud = useSalud()
  const [errores, setErrores] = useState({ total: 0, lista: [] })

  const cargarErrores = useCallback(async () => {
    try {
      const { total, errores: lista } = await api.get('errores.php')
      setErrores({ total, lista })
    } catch {  }
  }, [])

  useEffect(() => { cargarErrores() }, [cargarErrores])

  const limpiar = async () => {
    if (!window.confirm('¿Borrar el registro de errores?')) return
    try {
      await api.delete('errores.php')
      cargarErrores()
    } catch {  }
  }

  return (
    <div className="card border-0 shadow-sm p-3 mb-4">
      <div className="d-flex flex-wrap align-items-center gap-3">
        <span className="small fw-semibold text-muted text-uppercase">Estado del servidor</span>
        {salud.cargando ? (
          <span className="text-muted small" role="status">Comprobando...</span>
        ) : (
          <span className={`badge ${salud.enLinea ? 'bg-success' : 'bg-danger'}`}>
            {salud.enLinea ? 'En línea' : 'Sin respuesta'}
          </span>
        )}
        {salud.respuestaMs != null && <span className="small text-muted">{salud.respuestaMs} ms</span>}
        <span className="small text-muted">Errores de usuarios: {errores.total}</span>
        <button className="btn btn-sm btn-outline-secondary ms-auto" onClick={() => { salud.comprobar(); cargarErrores() }}>
          <i className="bi bi-arrow-repeat me-1"></i>Comprobar
        </button>
      </div>

      {salud.mensaje && <div className="small text-danger mt-2">{salud.mensaje}</div>}

      {errores.lista.length > 0 && (
        <details className="mt-2">
          <summary className="small">Ver últimos errores</summary>
          <ul className="small mb-2 mt-2">
            {errores.lista.map((e) => (
              <li key={e.id}>{e.fecha} · {e.pagina || '/'} · {e.mensaje}</li>
            ))}
          </ul>
          <button className="btn btn-sm btn-outline-danger" onClick={limpiar}>
            <i className="bi bi-trash me-1"></i>Limpiar registro
          </button>
        </details>
      )}
    </div>
  )
}

export default memo(EstadoServidor)