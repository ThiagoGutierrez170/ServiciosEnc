import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

const AdminRoute = () => {
    const { user, loading, isAuthenticated } = useAuth(); 

    if (loading) return <div>Cargando...</div>;

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    //si esta autenticado y no es admin redirigir a home
    if (user?.rol !== 'admin') {
        return <Navigate to="/home" replace />;
    }

    return <Outlet />;
};

export default AdminRoute;