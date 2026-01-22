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

import Home from './pages/Home.jsx'

import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminRoute from './components/AdminRoute.jsx'

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Presentacion />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/registro" element={<Registro />} />

                    <Route element={<ProtectedRoute />}>
                        <Route element={<MainLayout />}>
                            <Route path="/verificar-cuenta" element={<VerificarCuenta />} />
                            <Route path="/home" element={<Home />} />
                            
                            <Route path="/perfil-personal" element={<PerfilPersonal />} />

                            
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