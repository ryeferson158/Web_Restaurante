import { useState } from 'react'
import { useReservas } from '../context/ReservasContext.jsx'
import ModalItem from '../components/ModalItem.jsx'

export default function PromocionesAdmin() {
  const { promociones, agregarPromocion, editarPromocion, eliminarPromocion } = useReservas()
  const [modal, setModal] = useState(null)

  const borrar = (promo) => {
    if (!window.confirm(`¿Eliminar la promoción "${promo.nombre}"? Esta acción no se puede deshacer.`)) return
    eliminarPromocion(promo.id)
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Promociones</h2>
          <p className="text-muted mb-0">
            Añade, edita o elimina promociones; aparecen en la página de promociones del cliente.
          </p>
        </div>
        <button className="btn btn-primary fw-bold text-nowrap" onClick={() => setModal({ promo: null })}>
          <i className="bi bi-plus-lg me-1"></i>Añadir promoción
        </button>
      </div>

      <div className="card shadow-sm border-0 p-3">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th>Foto</th>
                <th>Promoción</th>
                <th>Precio</th>
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {promociones.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={p.imagen} alt={p.nombre} className="rounded"
                      style={{ width: 56, height: 40, objectFit: 'cover' }} />
                  </td>
                  <td className="fw-bold">{p.nombre}</td>
                  <td>S/{p.precio.toFixed(2)}</td>
                  <td className="text-muted">{p.descripcion}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => setModal({ promo: p })}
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
        {promociones.length === 0 && (
          <p className="text-muted text-center mt-3 mb-0">No hay promociones. Añade la primera con "Añadir promoción".</p>
        )}
      </div>

      {modal && (
        <ModalItem
          titulo={modal.promo ? `Editar ${modal.promo.nombre}` : 'Añadir promoción'}
          mostrarCategoria={false}
          inicial={modal.promo}
          alGuardar={modal.promo ? (datos) => editarPromocion(modal.promo.id, datos) : agregarPromocion}
          onCerrar={() => setModal(null)}
        />
      )}
    </div>
  )
}