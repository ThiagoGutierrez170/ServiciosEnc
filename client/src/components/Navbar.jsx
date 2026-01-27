import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Home, User, ShieldCheck, Search } from 'lucide-react';
import { useAuth } from '../context/useAuth'; 

const Navbar = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path 
            ? "text-blue-600 font-bold bg-blue-50" 
            : "text-gray-600 hover:text-blue-600 hover:bg-gray-50";
    };

    return (
        <nav className="bg-white shadow-md w-full z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    
                    <div className="flex-shrink-0 flex items-center">
                        <Link to="/home" className="text-xl font-bold text-blue-600 hover:text-blue-700 transition">
                            Servicios Encarnación
                        </Link>
                    </div>

                    <div className="hidden md:flex md:items-center md:space-x-4">
                        <Link 
                            to="/home" 
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${isActive('/home')}`}
                        >
                            <Home size={18} />
                            Home
                        </Link>

                        <Link 
                            to="/buscar-profesionales" 
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${isActive('/buscar-profesionales')}`}
                        >
                            <Search size={18} />
                            Buscar Profesionales
                        </Link>
                        
                        <Link 
                            to="/perfil-personal" 
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${isActive('/perfil-personal')}`}
                        >
                            <User size={18} />
                            Perfil
                        </Link>

                        {/* Botón Admin - Solo visible si el usuario es admin */}
                        {user?.rol === 'admin' && (
                            <Link 
                                to="/admin" 
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${isActive('/admin')}`}
                            >
                                <ShieldCheck size={18} />
                                Administración
                            </Link>
                        )}
                    </div>

                    {/* Botón Menú Móvil */}
                    <div className="flex items-center md:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            type="button"
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-blue-600 hover:bg-gray-100 focus:outline-none ring-offset-2 focus:ring-2 focus:ring-blue-500"
                        >
                            <span className="sr-only">Abrir menú principal</span>
                            {isOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Menú Móvil Desplegable */}
            {isOpen && (
                <div className="md:hidden bg-white border-t border-gray-100" id="mobile-menu">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        <Link
                            to="/home"
                            onClick={() => setIsOpen(false)}
                            className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${isActive('/home')}`}
                        >
                            <Home size={20} />
                            Home
                        </Link>

                        <Link
                            to="/buscar-profesionales"
                            onClick={() => setIsOpen(false)}
                            className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${isActive('/buscar-profesionales')}`}
                        >
                            <Search size={20} />
                            Buscar Profesionales
                        </Link>

                        <Link
                            to="/perfil-personal"
                            onClick={() => setIsOpen(false)}
                            className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${isActive('/perfil-personal')}`}
                        >
                            <User size={20} />
                            Perfil
                        </Link>

                        {user?.rol === 'admin' && (
                            <Link
                                to="/admin"
                                onClick={() => setIsOpen(false)}
                                className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${isActive('/admin')}`}
                            >
                                <ShieldCheck size={20} />
                                Administración
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;