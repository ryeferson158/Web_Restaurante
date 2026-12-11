import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/api.js'

const CADA_CUANTO = 15000

// Consulta periódicamente el estado del servidor
export function useSalud() {
  const [salud, setSalud] = useState({ cargando: true, enLinea: false, respuestaMs: null, mensaje: null })

  const comprobar = useCallback(async () => {
    try {
      const datos = await api.get('salud.php')
      setSalud({ cargando: false, enLinea: true, respuestaMs: datos.respuestaMs, mensaje: null })
    } catch (e) {
      setSalud({ cargando: false, enLinea: false, respuestaMs: null, mensaje: e.message })
    }
  }, [])

  useEffect(() => {
    comprobar()
    const reloj = setInterval(() => { if (!document.hidden) comprobar() }, CADA_CUANTO)
    return () => clearInterval(reloj)
  }, [comprobar])

  return { ...salud, comprobar }
}