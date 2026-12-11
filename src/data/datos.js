import { generarHorarios } from '../utils/reservas.js'

export const estadosMesa = ['Disponible', 'Mantenimiento', 'Dañada', 'Fuera de servicio']
export const coloresEstadoMesa = {
  Disponible: 'bg-success',
  Mantenimiento: 'bg-warning text-dark',
  Dañada: 'bg-danger',
  'Fuera de servicio': 'bg-secondary',
}

export const horarios = generarHorarios()

export const categoriasMenu = ['Platos de Fondo', 'Entradas', 'Postres', 'Bebidas']