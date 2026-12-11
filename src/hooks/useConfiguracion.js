import { useEffect, useState } from 'react'
import { api } from '../api/api.js'

const vacia = {
  adelantoPorPersona: 0,
  metodosPago: [],
  pago: { titular: '', numero: '' },
  contacto: { direccion: '', telefono: '', correo: '', horario: '' },
}
let guardada = null

// Datos del restaurante guardados en MySQL (contacto, pago y adelanto)
export function useConfiguracion() {
  const [config, setConfig] = useState(guardada || vacia)

  useEffect(() => {
    if (guardada) return
    let activo = true
    api.get('configuracion.php')
      .then((datos) => {
        guardada = datos
        if (activo) setConfig(datos)
      })
      .catch(() => {})
    return () => { activo = false }
  }, [])

  return config
}

export const _vaciarConfiguracion = () => { guardada = null }