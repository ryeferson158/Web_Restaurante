import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { api, borrarToken, guardarToken, obtenerToken } from '../api/api.js'
import { estadoActual, hayConflicto } from '../utils/reservas.js'
import { estadoInicial, reservasReducer } from './reservasReducer.js'

const ReservasContext = createContext(null)

const CADA_CUANTO_ACTUALIZAR = 10000

// Datos y acciones compartidos por toda la aplicación
export function ReservasProvider({ children }) {
  const [estado, dispatch] = useReducer(reservasReducer, null, () => ({
    ...estadoInicial,
    autenticado: Boolean(obtenerToken()),
  }))
  const { reservas: reservasGuardadas, mesas, autenticado } = estado

  // Carga los datos desde el servidor
  const recargar = useCallback(async () => {
    try {
      const [reservas, mesas, platos, promociones] = await Promise.all([
        api.get('reservas.php'),
        api.get('mesas.php'),
        api.get('platos.php'),
        api.get('promociones.php'),
      ])
      dispatch({ type: 'CARGA_OK', datos: { reservas, mesas, platos, promociones } })
    } catch (e) {
      if (e.estado === 401 && obtenerToken()) {

        borrarToken()
        dispatch({ type: 'SESION', valor: false })
        return recargar()
      }
      dispatch({ type: 'CARGA_ERROR', mensaje: e.message })
    }
  }, [])

  useEffect(() => {
    recargar()
    const reloj = setInterval(() => {
      if (!document.hidden) recargar()
    }, CADA_CUANTO_ACTUALIZAR)
    return () => clearInterval(reloj)
  }, [recargar])

  const [ahora, setAhora] = useState(() => new Date())
  useEffect(() => {
    const reloj = setInterval(() => setAhora(new Date()), 60000)
    return () => clearInterval(reloj)
  }, [])

  const reservas = useMemo(
    () => reservasGuardadas.map((r) => ({ ...r, estado: estadoActual(r, ahora) })),
    [reservasGuardadas, ahora]
  )

  const notificar = useCallback((tipo, texto) => dispatch({ type: 'AVISO', tipo, texto }), [])
  const cerrarAviso = useCallback(() => dispatch({ type: 'AVISO_CERRAR' }), [])

  // Inicia sesión del administrador
  const iniciarSesion = useCallback(async (usuario, clave) => {
    try {
      const { token } = await api.post('login.php', { usuario, clave })
      guardarToken(token)
      dispatch({ type: 'SESION', valor: true })
      await recargar()
      return { ok: true }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [recargar])

  // Cierra la sesión del administrador
  const cerrarSesion = useCallback(async () => {
    try { await api.delete('login.php') } catch {  }
    borrarToken()
    dispatch({ type: 'SESION', valor: false })
    recargar()
  }, [recargar])

  // Valida la reserva antes de enviarla
  const validarReserva = useCallback((datos, excluirId = null) => {
    const mesa = Number(datos.mesa)
    const personas = Number(datos.personas)
    const infoMesa = mesas.find((m) => m.id === mesa)
    const otras = excluirId ? reservasGuardadas.filter((r) => r.id !== excluirId) : reservasGuardadas

    if (!datos.hora) return { ok: false, mensaje: 'Elige la hora de llegada.' }
    if (!infoMesa) return { ok: false, mensaje: 'Elige una mesa.' }
    if (infoMesa.estado !== 'Disponible') {
      return { ok: false, mensaje: `${infoMesa.nombre} no está disponible (${infoMesa.estado}). Elige otra mesa.` }
    }
    if (personas > infoMesa.capacidad) {
      return { ok: false, mensaje: `${infoMesa.nombre} solo admite ${infoMesa.capacidad} personas.` }
    }
    if (hayConflicto(otras, { fecha: datos.fecha, hora: datos.hora, mesa })) {
      return {
        ok: false,
        mensaje: `${infoMesa.nombre} ya está ocupada a esa hora (cada reserva dura 1 h 30 min). Elige otra mesa u otro horario.`,
      }
    }
    return null
  }, [mesas, reservasGuardadas])

  // Registra una reserva
  const agregarReserva = useCallback(async (datos, estadoReserva = 'Pendiente') => {
    const error = validarReserva(datos)
    if (error) return error
    if (!datos.metodo || !String(datos.operacion || '').trim()) {
      return { ok: false, mensaje: 'Escribe el código de operación de tu pago de adelanto.' }
    }
    try {
      const nueva = await api.post('reservas.php', { ...datos, estado: estadoReserva })
      dispatch({ type: 'RESERVA_GUARDADA', item: nueva })
      return { ok: true, mensaje: 'Reserva registrada correctamente.' }
    } catch (e) {
      recargar()
      return { ok: false, mensaje: e.message }
    }
  }, [validarReserva, recargar])

  // Corrige los datos de una reserva
  const editarReserva = useCallback(async (id, datos) => {
    const actual = reservas.find((r) => r.id === id)
    if (!actual || (actual.estado !== 'Pendiente' && actual.estado !== 'Confirmada')) {
      return { ok: false, mensaje: 'Esta reserva ya no se puede editar.' }
    }
    const error = validarReserva(datos, id)
    if (error) return error
    try {
      const editada = await api.put(`reservas.php?id=${id}`, { ...datos, accion: 'editar' })
      dispatch({ type: 'RESERVA_GUARDADA', item: editada })
      return { ok: true, mensaje: 'Reserva actualizada.' }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [reservas, validarReserva])

  // Cambia el estado de la reserva
  const cambiarEstado = useCallback(async (id, nuevoEstado) => {
    try {
      const r = await api.put(`reservas.php?id=${id}`, { accion: 'estado', estado: nuevoEstado })
      dispatch({ type: 'RESERVA_GUARDADA', item: r })
      notificar('success', nuevoEstado === 'Confirmada' ? 'Reserva aprobada.' : 'Reserva anulada. La mesa quedó libre.')
    } catch (e) {
      notificar('danger', e.message)
    }
  }, [notificar])

  // Marca el adelanto como verificado
  const verificarPago = useCallback(async (id) => {
    try {
      const r = await api.put(`reservas.php?id=${id}`, { accion: 'verificar_pago' })
      dispatch({ type: 'RESERVA_GUARDADA', item: r })
      notificar('success', 'Pago verificado. Ya puedes aprobar la reserva.')
    } catch (e) {
      notificar('danger', e.message)
    }
  }, [notificar])

  // Crea una mesa
  const agregarMesa = useCallback(async (datos) => {
    try {
      const mesa = await api.post('mesas.php', datos)
      dispatch({ type: 'MESA_GUARDADA', item: mesa })
      return { ok: true, mensaje: 'Mesa agregada.' }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [])

  // Edita una mesa
  const editarMesa = useCallback(async (id, datos) => {
    try {
      const mesa = await api.put(`mesas.php?id=${id}`, datos)
      dispatch({ type: 'MESA_GUARDADA', item: mesa })
      return { ok: true, mensaje: 'Mesa actualizada.' }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [])

  const cambiarEstadoMesa = useCallback(async (id, nuevoEstado) => {
    const resultado = await editarMesa(id, { estado: nuevoEstado })
    if (!resultado.ok) notificar('danger', resultado.mensaje)
  }, [editarMesa, notificar])

  // Elimina una mesa
  const eliminarMesa = useCallback(async (id) => {
    try {
      await api.delete(`mesas.php?id=${id}`)
      dispatch({ type: 'MESA_ELIMINADA', id })
      return { ok: true, mensaje: 'Mesa eliminada.' }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [])

  const cambiarDisponibilidadPlato = useCallback(async (id, disponible) => {
    try {
      const plato = await api.put(`platos.php?id=${id}`, { disponible })
      dispatch({ type: 'PLATO_GUARDADO', item: plato })
      notificar('success', plato.disponible ? 'Plato disponible otra vez.' : 'Plato marcado como agotado.')
    } catch (e) {
      notificar('danger', e.message)
    }
  }, [notificar])

  // Crea un plato
  const agregarPlato = useCallback(async (datos) => {
    try {
      const plato = await api.post('platos.php', datos)
      dispatch({ type: 'PLATO_GUARDADO', item: plato })
      notificar('success', 'Plato agregado a la carta.')
      return { ok: true }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [notificar])

  // Edita un plato
  const editarPlato = useCallback(async (id, datos) => {
    try {
      const plato = await api.put(`platos.php?id=${id}`, datos)
      dispatch({ type: 'PLATO_GUARDADO', item: plato })
      notificar('success', 'Plato actualizado.')
      return { ok: true }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [notificar])

  // Elimina un plato
  const eliminarPlato = useCallback(async (id) => {
    try {
      await api.delete(`platos.php?id=${id}`)
      dispatch({ type: 'PLATO_ELIMINADO', id })
      notificar('success', 'Plato eliminado de la carta.')
      return { ok: true }
    } catch (e) {
      notificar('danger', e.message)
      return { ok: false, mensaje: e.message }
    }
  }, [notificar])

  // Crea una promoción
  const agregarPromocion = useCallback(async (datos) => {
    try {
      const promo = await api.post('promociones.php', datos)
      dispatch({ type: 'PROMOCION_GUARDADA', item: promo })
      notificar('success', 'Promoción agregada.')
      return { ok: true }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [notificar])

  // Edita una promoción
  const editarPromocion = useCallback(async (id, datos) => {
    try {
      const promo = await api.put(`promociones.php?id=${id}`, datos)
      dispatch({ type: 'PROMOCION_GUARDADA', item: promo })
      notificar('success', 'Promoción actualizada.')
      return { ok: true }
    } catch (e) {
      return { ok: false, mensaje: e.message }
    }
  }, [notificar])

  // Elimina una promoción
  const eliminarPromocion = useCallback(async (id) => {
    try {
      await api.delete(`promociones.php?id=${id}`)
      dispatch({ type: 'PROMOCION_ELIMINADA', id })
      notificar('success', 'Promoción eliminada.')
      return { ok: true }
    } catch (e) {
      notificar('danger', e.message)
      return { ok: false, mensaje: e.message }
    }
  }, [notificar])

  const valor = useMemo(() => ({
    reservas,
    mesas,
    platos: estado.platos,
    promociones: estado.promociones,
    cargando: estado.cargando,
    actualizadoEn: estado.actualizadoEn,
    error: estado.error,
    autenticado,
    aviso: estado.aviso,
    recargar, notificar, cerrarAviso, iniciarSesion, cerrarSesion,
    agregarReserva, editarReserva, cambiarEstado, verificarPago,
    agregarMesa, editarMesa, cambiarEstadoMesa, eliminarMesa,
    cambiarDisponibilidadPlato, agregarPlato, editarPlato, eliminarPlato, agregarPromocion, editarPromocion, eliminarPromocion,
  }), [
    reservas, mesas, estado.platos, estado.promociones, estado.cargando, estado.actualizadoEn, estado.error, autenticado, estado.aviso,
    recargar, notificar, cerrarAviso, iniciarSesion, cerrarSesion,
    agregarReserva, editarReserva, cambiarEstado, verificarPago,
    agregarMesa, editarMesa, cambiarEstadoMesa, eliminarMesa,
    cambiarDisponibilidadPlato, agregarPlato, editarPlato, eliminarPlato, agregarPromocion, editarPromocion, eliminarPromocion,
  ])

  return <ReservasContext.Provider value={valor}>{children}</ReservasContext.Provider>
}

// Acceso a los datos desde cualquier componente
export function useReservas() {
  return useContext(ReservasContext)
}