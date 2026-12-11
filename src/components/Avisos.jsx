import { useEffect } from 'react'
import { useReservas } from '../context/ReservasContext.jsx'

// Mensaje temporal que se cierra solo
export default function Avisos() {
  const { aviso, cerrarAviso } = useReservas()

  useEffect(() => {
    if (!aviso) return undefined
    const temporizador = setTimeout(cerrarAviso, 4000)
    return () => clearTimeout(temporizador)
  }, [aviso, cerrarAviso])

  if (!aviso) return null
  return (
    <div className="toast-container position-fixed bottom-0 end-0 p-3" style={{ zIndex: 2000 }}>
      <div className={`alert alert-${aviso.tipo} shadow d-flex align-items-center gap-3 mb-0`} role="status">
        <span>{aviso.texto}</span>
        <button type="button" className="btn-close ms-auto" aria-label="Cerrar aviso" onClick={cerrarAviso}></button>
      </div>
    </div>
  )
}