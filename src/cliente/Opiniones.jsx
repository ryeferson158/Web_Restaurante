import FormularioOpinion from '../components/FormularioOpinion.jsx'
import { enviarOpinion } from '../api/api.js'

export default function Opiniones() {
  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <h1 className="fw-bolder">Tu opinión nos importa</h1>
        <p className="lead text-muted">Cuéntanos cómo fue tu experiencia con nuestra página y qué podemos mejorar.</p>
      </div>
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card shadow border-0 p-4">
            <FormularioOpinion onEnviar={enviarOpinion} />
          </div>
        </div>
      </div>
    </div>
  )
}