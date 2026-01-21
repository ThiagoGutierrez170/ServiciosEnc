import { Routes, Route, BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthProvider.jsx'

import MainLayout from './components/MainLayout.jsx'

import Login from './pages/Auth/Login'
import Registro from './pages/Auth/Registro'
import VerificarCuenta from './pages/Auth/VerificarCuenta.jsx'
import Presentacion from './pages/Presentacion'

import PerfilPersonal from './pages/Usuarios/PerfilPersonal'

import Home from './pages/Home.jsx'

import ProtectedRoute from './pages/ProtectedRoute'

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

                            

                        </Route>

                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}
export default App