import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

const ProfesionalRoute = () => {
    const { user, loading, isAuthenticated } = useAuth(); 

    if (loading) return <div>Cargando...</div>;

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    //si esta autenticado y no es profesional redirigir a home
    if (user?.profesionalId == null) {
        return <Navigate to="/home" replace />;
    }

    return <Outlet />;
};

export default ProfesionalRoute;