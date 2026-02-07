import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

const ProtectedRoute = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  //mientras se consulta /auth/me
  if (loading) {
    return <div>Cargando...</div>;
  }

  //si no esta autenticado redirigir a login
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  //si llega a la ruta verificar-cuenta y si ya esta verificado redirigir a home
  if (location.pathname === '/verificar-cuenta' && user?.verificado) {
    return <Navigate to="/home" replace />;
  }

  //si no esta verificado redirigir a verificar-cuenta
  if (!user?.verificado && location.pathname !== '/verificar-cuenta') {
    return <Navigate to="/verificar-cuenta" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
