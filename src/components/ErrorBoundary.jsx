import { Component } from 'react'
import { reportarError } from '../utils/monitoreo.js'

// Muestra un mensaje si un componente falla
export default class ErrorBoundary extends Component {
  state = { fallo: false }

  static getDerivedStateFromError() {
    return { fallo: true }
  }

  componentDidCatch(error) {
    console.error('Error en la aplicación:', error)
    reportarError(error, 'ErrorBoundary')
  }

  render() {
    if (!this.state.fallo) return this.props.children
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-3">
        <div className="card shadow p-4 text-center" style={{ maxWidth: 420 }}>
          <h4 className="fw-bold">Algo salió mal</h4>
          <p className="text-muted">Ocurrió un error inesperado. Recarga la página para continuar.</p>
          <button className="btn btn-warning fw-bold" onClick={() => window.location.reload()}>Recargar</button>
        </div>
      </div>
    )
  }
}