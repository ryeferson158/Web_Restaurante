import { useState } from 'react'
import { enviarMensaje } from '../api/api.js'
import { useConfiguracion } from '../hooks/useConfiguracion.js'

export default function Contacto() {
  const { contacto } = useConfiguracion()
  const [datos, setDatos] = useState({ nombre: '', correo: '', mensaje: '' })
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  // Guarda el mensaje en la base de datos
  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    const resultado = await enviarMensaje(datos)
    setEnviando(false)
    setAviso({ tipo: resultado.ok ? 'success' : 'danger', texto: resultado.mensaje })
    if (resultado.ok) setDatos({ nombre: '', correo: '', mensaje: '' })
  }

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="fw-bolder">Contacto</h1>
        <p className="lead text-muted">Escríbenos o visítanos.</p>
      </div>

      <div className="row g-5">
        <div className="col-md-6">
          <h4 className="mb-3">Escríbenos</h4>
          <form onSubmit={enviar}>
            <div className="mb-3">
              <label htmlFor="nombre" className="form-label fw-bold">Nombres y apellidos</label>
              <input id="nombre" name="nombre" type="text" className="form-control" required value={datos.nombre} onChange={cambiar} />
            </div>
            <div className="mb-3">
              <label htmlFor="correo" className="form-label fw-bold">Correo</label>
              <input id="correo" name="correo" type="email" className="form-control" required value={datos.correo} onChange={cambiar} />
            </div>
            <div className="mb-3">
              <label htmlFor="mensaje" className="form-label fw-bold">Mensaje</label>
              <textarea id="mensaje" name="mensaje" rows="4" className="form-control" required value={datos.mensaje} onChange={cambiar}></textarea>
            </div>
            {aviso && <div className={`alert alert-${aviso.tipo}`} role="status">{aviso.texto}</div>}
            <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Enviando...' : 'Enviar'}</button>
          </form>
        </div>

        <div className="col-md-6">
          <h4 className="mb-3">Datos de contacto</h4>
          <p><i className="bi bi-geo-alt text-warning me-2"></i>{contacto.direccion}</p>
          <p><i className="bi bi-telephone text-warning me-2"></i>{contacto.telefono}</p>
          <p><i className="bi bi-envelope text-warning me-2"></i>{contacto.correo}</p>
          <p><i className="bi bi-clock text-warning me-2"></i>{contacto.horario}</p>

          <h4 className="mt-4 mb-3">Redes sociales</h4>
          <div className="fs-3 d-flex gap-3">
            <a href="#!" className="text-dark" aria-label="Facebook"><i className="bi bi-facebook"></i></a>
            <a href="#!" className="text-dark" aria-label="Instagram"><i className="bi bi-instagram"></i></a>
            <a href="#!" className="text-dark" aria-label="WhatsApp"><i className="bi bi-whatsapp"></i></a>
            <a href="#!" className="text-dark" aria-label="TikTok"><i className="bi bi-tiktok"></i></a>
          </div>
        </div>
      </div>
    </div>
  )
}