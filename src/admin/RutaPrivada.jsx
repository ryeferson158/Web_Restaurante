import { Navigate } from 'react-router-dom'
import { useReservas } from '../context/ReservasContext.jsx'

// Protege las rutas que requieren sesión
export default function RutaPrivada({ children }) {
  const { autenticado } = useReservas()
  return autenticado ? children : <Navigate to="/login" replace />
}