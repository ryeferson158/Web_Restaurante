import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/api.js'

// Carga las opiniones (solo administrador)
export function useOpiniones() {
  const [estado, setEstado] = useState({ opiniones: [], cargando: true, error: null })

  const recargar = useCallback(async () => {
    try {
      const opiniones = await api.get('opiniones.php')
      setEstado({ opiniones, cargando: false, error: null })
    } catch (e) {
      setEstado({ opiniones: [], cargando: false, error: e.message })
    }
  }, [])

  useEffect(() => { recargar() }, [recargar])

  return { ...estado, recargar }
}