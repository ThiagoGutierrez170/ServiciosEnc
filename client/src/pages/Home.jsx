import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { 
    Search, 
    Calendar, 
    Briefcase, 
    ClipboardList,
    User,
    Inbox,
    Bell,
    UserCog 
} from 'lucide-react';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white pt-10 pb-32 px-6 rounded-b-[3rem] shadow-xl relative overflow-hidden">
                <div className="max-w-5xl mx-auto relative z-10 flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold mb-2">
                            {'Hola ' + (user?.nombre || 'Usuario')}
                        </h1>
                        <p className="text-blue-100 text-lg max-w-lg leading-relaxed">
                            Gestiona tus servicios de manera fácil, rápida y segura.
                        </p>
                        
                        <div className="flex gap-2 mt-4">
                            {user?.tieneSolicitudesPendientes && (
                                <span className="bg-orange-500/20 border border-orange-400/30 text-orange-100 text-xs px-3 py-1 rounded-full flex items-center gap-1 backdrop-blur-sm">
                                    <Bell size={12} /> Solicitudes pendientes
                                </span>
                            )}
                            {user?.tieneServiciosAceptados && (
                                <span className="bg-green-500/20 border border-green-400/30 text-green-100 text-xs px-3 py-1 rounded-full flex items-center gap-1 backdrop-blur-sm">
                                    <Calendar size={12} /> Servicios activos
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 bg-blue-400 opacity-20 rounded-full blur-2xl"></div>
            </div>

            <div className="max-w-5xl mx-auto px-4 -mt-24 space-y-8 relative z-20">

                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center animate-fade-in-up">
                    <div className="inline-flex p-4 bg-blue-50 rounded-full text-blue-600 mb-4 shadow-inner">
                        <Search size={32} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">¿Necesitas ayuda con algo?</h2>
                    <p className="text-gray-500 mb-8 max-w-md mx-auto">
                        Encuentra electricistas, plomeros, técnicos y más profesionales calificados cerca de ti ahora mismo.
                    </p>
                    <Link 
                        to="/buscar-profesionales"
                        className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-200 hover:-translate-y-0.5 transition-all duration-200"
                    >
                        <Search size={20}/> Buscar Profesional
                    </Link>
                </div>

                {/* accsesos rápidos */}
                <div>
                    <h3 className="text-gray-800 font-bold mb-5 px-1 flex items-center gap-2 text-lg">
                        Accesos Rápidos
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                        <Link to="/solicitudes-realizadas" className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition flex flex-col items-center justify-center gap-3 text-center group hover:border-green-200 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-green-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition shadow-sm z-10">
                                <ClipboardList size={24}/>
                            </div>
                            <span className="text-sm font-semibold text-gray-700 group-hover:text-green-700 z-10">Mis Solicitudes</span>
                        </Link>

                        <Link to="/perfil-personal" className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition flex flex-col items-center justify-center gap-3 text-center group hover:border-purple-200 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-purple-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition shadow-sm z-10">
                                <User size={24}/>
                            </div>
                            <span className="text-sm font-semibold text-gray-700 group-hover:text-purple-700 z-10">Mi Perfil</span>
                        </Link>

                        {/* accsesos rápidos para profesionales */}
                        {user?.profesionalId ? (
                            <>
                                <Link to="/solicitudes-recibidas" className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition flex flex-col items-center justify-center gap-3 text-center group hover:border-orange-200 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-16 h-16 bg-orange-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                                    <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition shadow-sm z-10">
                                        <Inbox size={24}/>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-700 group-hover:text-orange-700 z-10">Solicitudes Recibidas</span>
                                </Link>

                                <Link to="/perfil-profesional" className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition flex flex-col items-center justify-center gap-3 text-center group hover:border-blue-200 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition shadow-sm z-10">
                                        <UserCog size={24}/>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-700 group-hover:text-blue-700 z-10">Perfil Profesional</span>
                                </Link>
                            </>
                        ) : (
                            <Link to="/crear-perfil-profesional" className="bg-gradient-to-br from-gray-800 to-gray-900 p-5 rounded-2xl shadow-md text-white hover:shadow-xl transition flex flex-col items-center justify-center gap-3 text-center group transform hover:-translate-y-1 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-full bg-white/5 opacity-0 group-hover:opacity-100 transition"></div>
                                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition backdrop-blur-sm shadow-inner">
                                    <Briefcase size={24}/>
                                </div>
                                <span className="text-sm font-bold">Crear Perfil Profesional</span>
                            </Link>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;