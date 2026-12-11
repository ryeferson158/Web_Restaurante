import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './estilos.css'

import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { ReservasProvider } from './context/ReservasContext.jsx'
import { activarMonitoreoGlobal } from './utils/monitoreo.js'

activarMonitoreoGlobal()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ReservasProvider>
          <App />
        </ReservasProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
)