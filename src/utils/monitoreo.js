import { API_URL } from '../api/config.js'

const RECIENTES = new Map()
const ESPERA_MS = 10000

// Envía al servidor los errores del navegador
export function reportarError(error, origen = 'aplicación') {
  try {
    const mensaje = String(error?.message || error || 'Error desconocido').slice(0, 300)
    const ahora = Date.now()
    if (RECIENTES.has(mensaje) && ahora - RECIENTES.get(mensaje) < ESPERA_MS) return
    RECIENTES.set(mensaje, ahora)

    fetch(`${API_URL}/errores.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mensaje,
        origen,
        pagina: window.location.pathname,
        detalle: String(error?.stack || '').slice(0, 1000),
      }),
      keepalive: true,
    }).catch(() => {  })
  } catch {  }
}

// Captura errores fuera de React y promesas sin manejar
export function activarMonitoreoGlobal() {
  window.addEventListener('error', (e) => reportarError(e.error || e.message, 'error global'))
  window.addEventListener('unhandledrejection', (e) => reportarError(e.reason, 'promesa sin capturar'))
}

export const _vaciarRecientes = () => RECIENTES.clear()