import { Routes, Route, BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthProvider.jsx'

import MainLayout from './components/MainLayout.jsx'

import Login from './pages/Auth/Login'
import Registro from './pages/Auth/Registro'
import VerificarCuenta from './pages/Auth/VerificarCuenta.jsx'
import Presentacion from './pages/Presentacion'

import PerfilPersonal from './pages/Usuarios/PerfilPersonal'

import Dashboard from './pages/Auditoria/Dashboar.jsx'
import Reportes from './pages/Auditoria/Reportes.jsx'
import Apelaciones from './pages/Auditoria/Apelaciones.jsx'
import DetalleUsuario from './pages/Auditoria/DetalleUsuario.jsx'
import DetalleReporte from './pages/Auditoria/DetalleReporte.jsx'

import CrearPerfilProfesional from './pages/Profesionales/CrearPerfilProfesional.jsx'
import BuscarProfesionales from './pages/Profesionales/BuscarProfesionales.jsx'
import VisualizarProfesional from './pages/Profesionales/VisualizarProfesional.jsx'
import PerfilProfesional from './pages/Profesionales/PerfilProfesional.jsx'

import CrearServicio from './pages/Servicios/CrearServicio.jsx'
import SolicitudesRecibidas from './pages/Servicios/SolicitudesRecibidas.jsx'
import SolicitudesRealizadas from './pages/Servicios/SolicitudesRealizadas.jsx'
import DetalleSolicitud from './pages/Servicios/DetalleSolicitud.jsx'

import Home from './pages/Home.jsx'

import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminRoute from './components/AdminRoute.jsx'
import ProfesionalRoute from './components/ProfesionalRoute.jsx'

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Presentacion />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/registro" element={<Registro />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/verificar-cuenta" element={<VerificarCuenta />} />
                        
                        {/* rutas y barra de navegacion para todas las páginas del sistema */}
                        <Route element={<MainLayout />}>
                            <Route path="/home" element={<Home />} />
                            
                            <Route path="/perfil-personal" element={<PerfilPersonal />} />

                            <Route path="/crear-perfil-profesional" element={<CrearPerfilProfesional />} />    
                            <Route path="/buscar-profesionales" element={<BuscarProfesionales />} />
                            <Route path="/visualizar-profesional/:id" element={<VisualizarProfesional />} />

                            <Route path="/crear-servicio" element={<CrearServicio />} />
                            <Route path="/solicitudes-realizadas" element={<SolicitudesRealizadas />} />
                            <Route path="/detalle-servicio/:id" element={<DetalleSolicitud />} />

                            <Route element={<ProfesionalRoute />}>
                                <Route path="/perfil-profesional" element={<PerfilProfesional />} />
                                
                                <Route path="/solicitudes-recibidas" element={<SolicitudesRecibidas />} />

                            </Route>
                            
                            {/* rutas y barra de navegacion protegidas para el administrador */}
                            <Route element={<AdminRoute />}>
                                <Route path="/admin" element={<Dashboard />} />
                                <Route path="/reportes" element={<Reportes />} />
                                <Route path="/apelaciones" element={<Apelaciones />} />
                                <Route path="/detalle-usuario/:id" element={<DetalleUsuario />} />
                                <Route path="/detalle-reporte/:id" element={<DetalleReporte />} />
                            </Route>
                        </Route>

                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}
export default App