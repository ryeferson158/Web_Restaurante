import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/api.js'

// Carga los mensajes de contacto (solo administrador)
export function useMensajes() {
  const [estado, setEstado] = useState({ mensajes: [], cargando: true, error: null })

  const recargar = useCallback(async () => {
    try {
      const mensajes = await api.get('mensajes.php')
      setEstado({ mensajes, cargando: false, error: null })
    } catch (e) {
      setEstado({ mensajes: [], cargando: false, error: e.message })
    }
  }, [])

  useEffect(() => { recargar() }, [recargar])

  return { ...estado, recargar }
}