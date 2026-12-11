import { useId, useState } from 'react'
import { categoriasMenu } from '../data/datos.js'

const vacio = { nombre: '', categoria: 'Platos de Fondo', precio: '', descripcion: '', imagen: '' }

// Formulario compartido de platos y promociones
export default function FormularioItem({ titulo, alGuardar, mostrarCategoria = true, enModal = false, inicial = null }) {
  const id = useId()
  const [datos, setDatos] = useState(() =>
    inicial
      ? {
          nombre: inicial.nombre,
          categoria: inicial.categoria || vacio.categoria,
          precio: String(inicial.precio),
          descripcion: inicial.descripcion,
          imagen: inicial.imagen || '',
        }
      : vacio
  )
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [versionFoto, setVersionFoto] = useState(0)

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  const elegirFoto = (e) => {
    const archivo = e.target.files[0]
    if (!archivo) return
    if (archivo.size > 500 * 1024) {
      setError('La foto pesa más de 500 KB. Elige una más pequeña.')
      e.target.value = ''
      return
    }
    setError('')
    const lector = new FileReader()
    lector.onload = () => setDatos((d) => ({ ...d, imagen: lector.result }))
    lector.readAsDataURL(archivo)
  }

  const guardar = async (e) => {
    e.preventDefault()
    if (!datos.nombre.trim() || !datos.descripcion.trim() || Number(datos.precio) <= 0) {
      setError('Completa el nombre, un precio mayor a 0 y la descripción.')
      return
    }
    setEnviando(true)
    const paraGuardar = {
      nombre: datos.nombre.trim(),
      categoria: datos.categoria,
      precio: Number(datos.precio),
      descripcion: datos.descripcion.trim(),
      imagen: datos.imagen,
    }

    if (inicial && datos.imagen === inicial.imagen) delete paraGuardar.imagen
    const resultado = await alGuardar(paraGuardar)
    setEnviando(false)
    if (resultado && resultado.ok === false) {
      setError(resultado.mensaje)
      return
    }
    if (!inicial) {
      setDatos(vacio)
      setVersionFoto((v) => v + 1)
    }
    setError('')
  }

  return (
    <form className={enModal ? '' : 'card shadow-sm border-0 p-3 mb-4'} onSubmit={guardar}>
      {!enModal && <h5 className="fw-bold mb-3">{titulo}</h5>}

      <div className="row g-3">
        <div className={mostrarCategoria ? 'col-md-5' : 'col-md-6'}>
          <label className="form-label" htmlFor={`${id}-nombre`}>Nombre</label>
          <input id={`${id}-nombre`} className="form-control" name="nombre" value={datos.nombre} onChange={cambiar} />
        </div>

        {mostrarCategoria && (
          <div className="col-md-3">
            <label className="form-label" htmlFor={`${id}-categoria`}>Categoría</label>
            <select id={`${id}-categoria`} className="form-select" name="categoria" value={datos.categoria} onChange={cambiar}>
              {categoriasMenu.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        )}

        <div className={mostrarCategoria ? 'col-md-4' : 'col-md-6'}>
          <label className="form-label" htmlFor={`${id}-precio`}>Precio (S/)</label>
          <input id={`${id}-precio`} type="number" min="0" step="0.5" className="form-control" name="precio"
            value={datos.precio} onChange={cambiar} />
        </div>

        <div className="col-12">
          <label className="form-label" htmlFor={`${id}-descripcion`}>Descripción</label>
          <textarea id={`${id}-descripcion`} rows="2" className="form-control" name="descripcion"
            value={datos.descripcion} onChange={cambiar}></textarea>
        </div>

        <div className="col-md-8">
          <label className="form-label" htmlFor={`${id}-foto`}>{inicial ? 'Cambiar foto (opcional)' : 'Foto (opcional)'}</label>
          <input id={`${id}-foto`} key={versionFoto} type="file" accept="image/*" className="form-control" onChange={elegirFoto} />
        </div>

        <div className="col-md-4 d-flex align-items-end">
          {datos.imagen && (
            <img src={datos.imagen} alt="Vista previa" className="rounded"
              style={{ height: 60, width: 80, objectFit: 'cover' }} />
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}

      <div className="mt-3">
        <button className="btn btn-warning fw-bold" type="submit" disabled={enviando}>
          <i className={`bi ${inicial ? 'bi-check-lg' : 'bi-plus-lg'} me-1`}></i>{enviando ? 'Guardando...' : inicial ? 'Guardar cambios' : 'Agregar'}
        </button>
      </div>
    </form>
  )
}