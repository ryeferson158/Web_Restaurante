import { memo } from 'react'

const colores = {
  Confirmada: 'bg-success',
  Pendiente: 'bg-warning text-dark',
  Cancelada: 'bg-danger',
  Completada: 'bg-dark',
  Vencida: 'bg-secondary',
}

function BadgeEstado({ estado }) {
  return (
    <span className={`badge ${colores[estado]}`}>
      {estado === 'Completada' && <i className="bi bi-check2-all me-1"></i>}
      {estado === 'Cancelada' ? 'Anulada' : estado}
    </span>
  )
}

export default memo(BadgeEstado)