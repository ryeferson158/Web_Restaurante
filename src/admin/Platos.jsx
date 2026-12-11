import { useState } from 'react'
import { useReservas } from '../context/ReservasContext.jsx'
import ModalItem from '../components/ModalItem.jsx'

export default function Platos() {
  const { platos, cambiarDisponibilidadPlato, agregarPlato, editarPlato, eliminarPlato } = useReservas()
  const [modal, setModal] = useState(null)

  const borrar = (plato) => {
    if (!window.confirm(`¿Eliminar "${plato.nombre}" de la carta? Esta acción no se puede deshacer.`)) return
    eliminarPlato(plato.id)
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Platos</h2>
          <p className="text-muted mb-0">
            Añade, edita o elimina platos (se ven en la carta del cliente) y márcalos como agotados.
          </p>
        </div>
        <button className="btn btn-primary fw-bold text-nowrap" onClick={() => setModal({ plato: null })}>
          <i className="bi bi-plus-lg me-1"></i>Añadir plato
        </button>
      </div>

      <div className="card shadow-sm border-0 p-3">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th>Foto</th>
                <th>Plato</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {platos.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={p.imagen} alt={p.nombre} className="rounded"
                      style={{ width: 56, height: 40, objectFit: 'cover' }} />
                  </td>
                  <td className="fw-bold">{p.nombre}</td>
                  <td className="text-muted">{p.categoria}</td>
                  <td>S/{p.precio.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${p.disponible ? 'bg-success' : 'bg-secondary'}`}>
                      {p.disponible ? 'Disponible' : 'Agotado'}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <button className="btn btn-sm btn-outline-dark"
                        onClick={() => cambiarDisponibilidadPlato(p.id, !p.disponible)}>
                        {p.disponible ? 'Marcar agotado' : 'Marcar disponible'}
                      </button>
                      <button className="btn btn-sm btn-outline-primary" onClick={() => setModal({ plato: p })}
                        aria-label={`Editar ${p.nombre}`}>
                        <i className="bi bi-pencil me-1"></i>Editar
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => borrar(p)}
                        aria-label={`Eliminar ${p.nombre}`}>
                        <i className="bi bi-trash me-1"></i>Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {platos.length === 0 && (
          <p className="text-muted text-center mt-3 mb-0">No hay platos. Añade el primero con "Añadir plato".</p>
        )}
      </div>

      {modal && (
        <ModalItem
          titulo={modal.plato ? `Editar ${modal.plato.nombre}` : 'Añadir plato'}
          inicial={modal.plato}
          alGuardar={modal.plato ? (datos) => editarPlato(modal.plato.id, datos) : agregarPlato}
          onCerrar={() => setModal(null)}
        />
      )}
    </div>
  )
}