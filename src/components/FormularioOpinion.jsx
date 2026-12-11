import { memo, useState } from 'react'

// Encuesta de usabilidad del cliente
function FormularioOpinion({ onEnviar }) {
  const [puntuacion, setPuntuacion] = useState(0)
  const [sinAyuda, setSinAyuda] = useState(true)
  const [nombre, setNombre] = useState('')
  const [comentario, setComentario] = useState('')
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [enviada, setEnviada] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    if (puntuacion === 0) {
      setAviso({ tipo: 'danger', texto: 'Elige una puntuación de 1 a 5 estrellas.' })
      return
    }
    setEnviando(true)
    const resultado = await onEnviar({ nombre, puntuacion, sinAyuda, comentario })
    setEnviando(false)
    if (resultado.ok) {
      setEnviada(true)
    } else {
      setAviso({ tipo: 'danger', texto: resultado.mensaje })
    }
  }

  if (enviada) {
    return (
      <div className="alert alert-success mb-0" role="status">
        <i className="bi bi-heart-fill me-2"></i>¡Gracias por tu opinión! Nos ayuda a mejorar la página.
      </div>
    )
  }

  return (
    <form onSubmit={enviar} aria-label="Opinión sobre la página">
      <h5 className="fw-bold">¿Qué tal fue reservar en nuestra página?</h5>
      <p className="small text-muted">Son 20 segundos y nos ayuda a mejorarla.</p>

      <div className="mb-3" role="group" aria-label="Puntuación">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" className="btn btn-link p-0 me-1 fs-3 text-warning"
            aria-label={`${n} de 5`} aria-pressed={puntuacion === n}
            onClick={() => { setPuntuacion(n); setAviso(null) }}>
            <i className={`bi ${n <= puntuacion ? 'bi-star-fill' : 'bi-star'}`}></i>
          </button>
        ))}
      </div>

      <div className="mb-3">
        <div className="form-label fw-bold">¿Pudiste reservar sin ayuda de nadie?</div>
        <div className="form-check form-check-inline">
          <input className="form-check-input" type="radio" id="sinAyudaSi" name="sinAyuda"
            checked={sinAyuda} onChange={() => setSinAyuda(true)} />
          <label className="form-check-label" htmlFor="sinAyudaSi">Sí</label>
        </div>
        <div className="form-check form-check-inline">
          <input className="form-check-input" type="radio" id="sinAyudaNo" name="sinAyuda"
            checked={!sinAyuda} onChange={() => setSinAyuda(false)} />
          <label className="form-check-label" htmlFor="sinAyudaNo">No, me costó</label>
        </div>
      </div>

      <div className="mb-3">
        <label htmlFor="opinionComentario" className="form-label fw-bold">¿Qué mejorarías? (opcional)</label>
        <textarea id="opinionComentario" rows="2" maxLength="500" className="form-control"
          value={comentario} onChange={(e) => setComentario(e.target.value)}></textarea>
      </div>

      <div className="mb-3">
        <label htmlFor="opinionNombre" className="form-label fw-bold">Tu nombre (opcional)</label>
        <input id="opinionNombre" type="text" maxLength="80" className="form-control"
          value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </div>

      {aviso && <div className={`alert alert-${aviso.tipo} py-2`} role="alert">{aviso.texto}</div>}

      <button type="submit" className="btn btn-dark fw-bold" disabled={enviando}>
        {enviando ? 'Enviando...' : 'Enviar opinión'}
      </button>
    </form>
  )
}

export default memo(FormularioOpinion)