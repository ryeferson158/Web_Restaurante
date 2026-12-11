import FormularioItem from './FormularioItem.jsx'

export default function ModalItem({ titulo, alGuardar, mostrarCategoria = true, inicial = null, onCerrar }) {
  const guardar = async (datos) => {
    const resultado = await alGuardar(datos)
    if (resultado && resultado.ok !== false) onCerrar()
    return resultado
  }

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-label={titulo}
      style={{ backgroundColor: 'rgba(34, 34, 34, 0.6)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title fw-bold">{titulo}</h5>
            <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCerrar}></button>
          </div>
          <div className="modal-body">
            <FormularioItem titulo={titulo} alGuardar={guardar} mostrarCategoria={mostrarCategoria} inicial={inicial} enModal />
          </div>
        </div>
      </div>
    </div>
  )
}