// Estado inicial de la aplicación
export const estadoInicial = {
  reservas: [],
  mesas: [],
  platos: [],
  promociones: [],
  cargando: true,
  actualizadoEn: null,
  error: null,
  autenticado: false,
  aviso: null,
}

// Reemplaza el elemento por id o lo agrega
const guardarEn = (lista, item, alFinal = false) =>
  lista.some((x) => x.id === item.id)
    ? lista.map((x) => (x.id === item.id ? item : x))
    : alFinal ? [...lista, item] : [item, ...lista]

// Actualiza el estado según la acción recibida
export function reservasReducer(estado, accion) {
  switch (accion.type) {
    case 'CARGA_OK':
      return { ...estado, ...accion.datos, cargando: false, error: null, actualizadoEn: new Date() }
    case 'CARGA_ERROR':
      return { ...estado, cargando: false, error: accion.mensaje }
    case 'SESION':
      return { ...estado, autenticado: accion.valor }

    case 'RESERVA_GUARDADA':
      return { ...estado, reservas: guardarEn(estado.reservas, accion.item) }
    case 'MESA_GUARDADA':
      return { ...estado, mesas: guardarEn(estado.mesas, accion.item, true) }
    case 'MESA_ELIMINADA':
      return { ...estado, mesas: estado.mesas.filter((m) => m.id !== accion.id) }
    case 'PLATO_GUARDADO':
      return { ...estado, platos: guardarEn(estado.platos, accion.item, true) }
    case 'PLATO_ELIMINADO':
      return { ...estado, platos: estado.platos.filter((p) => p.id !== accion.id) }
    case 'PROMOCION_GUARDADA':
      return { ...estado, promociones: guardarEn(estado.promociones, accion.item, true) }
    case 'PROMOCION_ELIMINADA':
      return { ...estado, promociones: estado.promociones.filter((p) => p.id !== accion.id) }

    case 'AVISO':
      return { ...estado, aviso: { id: Date.now() + Math.random(), tipo: accion.tipo, texto: accion.texto } }
    case 'AVISO_CERRAR':
      return { ...estado, aviso: null }
    default:
      return estado
  }
}