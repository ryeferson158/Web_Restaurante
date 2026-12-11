import FormularioReserva from '../components/FormularioReserva.jsx'
import FormularioOpinion from '../components/FormularioOpinion.jsx'
import { useReservas } from '../context/ReservasContext.jsx'
import { enviarOpinion } from '../api/api.js'

export default function Reservar() {
  const { agregarReserva } = useReservas()

  const guardar = async (datos) => {
    const resultado = await agregarReserva(datos, 'Pendiente')
    if (resultado.ok) {
      return { ok: true, mensaje: '¡Solicitud enviada! Cuando el restaurante verifique tu pago de adelanto, confirmará tu reserva.' }
    }
    return resultado
  }

  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <h1 className="fw-bolder">Reserva una mesa</h1>
        <p className="lead text-muted">Elige el día en el calendario y tu hora de llegada. Cada reserva dura 1 h 30 min.</p>
      </div>

      <div className="row justify-content-center">
        <div className="col-xl-10">
          <div className="card shadow border-0 p-4">
            <FormularioReserva onGuardar={guardar} textoBoton="Enviar solicitud" />
          </div>

          <div className="card shadow-sm border-0 p-4 mt-4">
            <FormularioOpinion onEnviar={enviarOpinion} />
          </div>
        </div>
      </div>
    </div>
  )
}