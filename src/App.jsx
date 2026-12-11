import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import LayoutCliente from './cliente/LayoutCliente.jsx'
import Inicio from './cliente/Inicio.jsx'
import Carta from './cliente/Carta.jsx'
import Promociones from './cliente/Promociones.jsx'
import Nosotros from './cliente/Nosotros.jsx'
import Contacto from './cliente/Contacto.jsx'
import Reservar from './cliente/Reservar.jsx'
import Opiniones from './cliente/Opiniones.jsx'

import EstadoConexion from './components/EstadoConexion.jsx'
import Avisos from './components/Avisos.jsx'

import Login from './admin/Login.jsx'
import RutaPrivada from './admin/RutaPrivada.jsx'
import LayoutAdmin from './admin/LayoutAdmin.jsx'
// Páginas del panel cargadas bajo demanda
const Dashboard = lazy(() => import('./admin/Dashboard.jsx'))
const Reservas = lazy(() => import('./admin/Reservas.jsx'))
const Calendario = lazy(() => import('./admin/Calendario.jsx'))
const Mesas = lazy(() => import('./admin/Mesas.jsx'))
const Platos = lazy(() => import('./admin/Platos.jsx'))
const PromocionesAdmin = lazy(() => import('./admin/PromocionesAdmin.jsx'))
const Reportes = lazy(() => import('./admin/Reportes.jsx'))
const OpinionesAdmin = lazy(() => import('./admin/OpinionesAdmin.jsx'))
const MensajesAdmin = lazy(() => import('./admin/MensajesAdmin.jsx'))

const Cargando = (
  <div className="p-5 text-center text-muted" role="status">
    <div className="spinner-border spinner-border-sm text-warning me-2" aria-hidden="true"></div>Cargando...
  </div>
)

// Rutas del cliente y del administrador
export default function App() {
  return (
    <EstadoConexion>
    <Avisos />
    <Suspense fallback={Cargando}>
    <Routes>
      <Route element={<LayoutCliente />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/carta" element={<Carta />} />
        <Route path="/promociones" element={<Promociones />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/reservar" element={<Reservar />} />
        <Route path="/opiniones" element={<Opiniones />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<RutaPrivada><LayoutAdmin /></RutaPrivada>}>
        <Route index element={<Dashboard />} />
        <Route path="reservas" element={<Reservas />} />
        <Route path="calendario" element={<Calendario />} />
        <Route path="mesas" element={<Mesas />} />
        <Route path="platos" element={<Platos />} />
        <Route path="promociones" element={<PromocionesAdmin />} />
        <Route path="reportes" element={<Reportes />} />
        <Route path="opiniones" element={<OpinionesAdmin />} />
        <Route path="mensajes" element={<MensajesAdmin />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
    </EstadoConexion>
  )
}