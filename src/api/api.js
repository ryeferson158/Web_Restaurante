import { API_URL } from './config.js'

const CLAVE_TOKEN = 'rincon_token'

export const obtenerToken = () => {
  try { return sessionStorage.getItem(CLAVE_TOKEN) } catch { return null }
}
export const guardarToken = (token) => {
  try { sessionStorage.setItem(CLAVE_TOKEN, token) } catch {  }
}
export const borrarToken = () => {
  try { sessionStorage.removeItem(CLAVE_TOKEN) } catch {  }
}

export class ErrorApi extends Error {
  constructor(mensaje, estado = 0) {
    super(mensaje)
    this.estado = estado
  }
}

// Petición HTTP común con token y manejo de errores
async function pedir(ruta, metodo = 'GET', cuerpo) {
  const cabeceras = {}
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json'
  const token = obtenerToken()
  if (token) cabeceras['X-Token'] = token

  let respuesta
  try {
    respuesta = await fetch(`${API_URL}/${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    })
  } catch {
    throw new ErrorApi('No se pudo conectar con el servidor. Revisa que Apache y MySQL estén encendidos en XAMPP.')
  }

  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    throw new ErrorApi(datos?.mensaje || 'El servidor respondió con un error.', respuesta.status)
  }
  return datos
}

// Métodos get, post, put y delete de la API
export const api = {
  get: (ruta) => pedir(ruta),
  post: (ruta, cuerpo) => pedir(ruta, 'POST', cuerpo),
  put: (ruta, cuerpo) => pedir(ruta, 'PUT', cuerpo),
  delete: (ruta) => pedir(ruta, 'DELETE'),
}

// Envía el mensaje del formulario de contacto
export async function enviarMensaje(datos) {
  try {
    await api.post('mensajes.php', datos)
    return { ok: true, mensaje: '¡Gracias! Recibimos tu mensaje.' }
  } catch (e) {
    return { ok: false, mensaje: e.message }
  }
}

// Envía la opinión del cliente
export async function enviarOpinion(datos) {
  try {
    await api.post('opiniones.php', datos)
    return { ok: true, mensaje: '¡Gracias! Tu opinión nos ayuda a mejorar.' }
  } catch (e) {
    return { ok: false, mensaje: e.message }
  }
}