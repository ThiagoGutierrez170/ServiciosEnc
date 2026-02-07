import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import serviciosService from '../../utils/Services/servicios.service';
import Swal from 'sweetalert2';
import Valorar from './components/Valorar';

import { 
    Calendar, 
    Clock, 
    Briefcase, 
    User, 
    ChevronRight, 
    Star,
    Filter,
    AlertCircle,
    XCircle,
    ArrowLeft,
    ArrowRight
} from 'lucide-react';

const ESTADOS = [
    { key: 'pendiente', label: 'Pendientes' },
    { key: 'aceptada', label: 'Aceptadas' },
    { key: 'finalizada', label: 'Finalizadas' },
    { key: 'rechazada', label: 'Rechazadas' },
    { key: 'cancelado', label: 'Canceladas' }
];

const SolicitudesRealizadas = () => {
    const navigate = useNavigate();
    
    const [servicios, setServicios] = useState([]);
    const [pendientesValoracion, setPendientesValoracion] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [estadoActual, setEstadoActual] = useState('pendiente');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [servicioAValorar, setServicioAValorar] = useState(null);

    const fetchServicios = useCallback( async () => {
        setLoading(true);
        try {
            const { data } = await serviciosService.obtenerServiciosUsuario({ 
                status: estadoActual, 
                page: page, 
                limit: 6 
            }); 
            
            const responseData = data.data;
            setServicios(responseData.servicios || []);
            setPendientesValoracion(responseData.pendientesValoracion || []);
            
            if (responseData.pagination) {
                setTotalPages(responseData.pagination.totalPages);
            }

        } catch (error) {
            if (error.response?.status === 404) {
                setServicios([]);
                setTotalPages(1);
            } else {
                console.error(error);
            }
        } finally {
            setLoading(false);
        }
    }, [estadoActual, page]);

    useEffect(() => {
        fetchServicios();
    }, [fetchServicios]);

    const handleCambiarEstado = (nuevoEstado) => {
        setEstadoActual(nuevoEstado);
        setPage(1); 
    };

    const handleCancelar = (id) => {
        Swal.fire({
            title: 'Cancelar Solicitud',
            input: 'textarea',
            inputLabel: 'Motivo de la cancelación',
            inputPlaceholder: 'Escribe por qué necesitas cancelar...',
            showCancelButton: true,
            confirmButtonText: 'Sí, cancelar',
            confirmButtonColor: '#EF4444',
            cancelButtonText: 'Volver',
            showLoaderOnConfirm: true,
            inputValidator: (value) => {
                if (!value) return 'Debes escribir un motivo';
                if (value.length < 10) return 'El motivo es muy corto';
            },
            preConfirm: async (motivo) => {
                try {
                    await serviciosService.cancelarServicio(id, { motivo });
                    return true;
                } catch (error) {
                    Swal.showValidationMessage(
                        `Error: ${error.response?.data?.message || 'No se pudo cancelar'}`
                    );
                }
            }
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire('Cancelado', 'El servicio ha sido cancelado exitosamente.', 'success');
                fetchServicios();
            }
        });
    };

    const ServiceCard = ({ servicio, esValoracion = false }) => {
        const profesionalData = servicio.profesionalId || {};
        const usuarioProfesional = profesionalData.usuarioId || {};
        
        const nombre = usuarioProfesional.nombre || 'Usuario';
        const apellido = usuarioProfesional.apellido || 'Desconocido';
        const foto = usuarioProfesional.foto || null;
        const rubro = profesionalData.rubro || 'General';
        
        const fecha = servicio.fechaHoraServicio ? new Date(servicio.fechaHoraServicio) : new Date();

        return (
            <div className={`bg-white rounded-xl shadow-sm border p-5 transition-all hover:shadow-md flex flex-col justify-between h-full
                ${esValoracion ? 'border-yellow-300 ring-1 ring-yellow-100' : 'border-gray-100'}`}>
                
                <div>
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0">
                                {foto ? (
                                    <img src={foto} alt="Pro" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400"><User size={20}/></div>
                                )}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 text-sm sm:text-base line-clamp-1">
                                    {nombre} {apellido}
                                </h3>
                                <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-medium border border-blue-100">
                                    <Briefcase size={10} /> {rubro}
                                </span>
                            </div>
                        </div>
                        {esValoracion && (
                            <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                                <Star size={12} className="fill-current"/> Pendiente
                            </span>
                        )}
                    </div>

                    {/* tarjeta */}
                    <div className="space-y-3 mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Calendar size={16} className="text-blue-500" />
                            <span className="capitalize">
                                {fecha.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}
                            </span>
                            <span className="text-gray-300">|</span>
                            <Clock size={16} className="text-blue-500" />
                            <span>
                                {fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <p className="text-gray-600 text-sm line-clamp-2 italic">
                                "{servicio.descripcion || 'Sin descripción'}"
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-2 pt-3 border-t border-gray-100 mt-auto">
                    <button 
                        onClick={() => navigate(`/detalle-servicio/${servicio._id}`)}
                        className="flex-1 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition flex items-center justify-center gap-1"
                    >
                        Ver Detalles <ChevronRight size={14}/>
                    </button>
                    
                    {/* botón cancelar (solo pendientes) */}
                    {!esValoracion && servicio.estado === 'pendiente' && (
                        <button 
                            onClick={() => handleCancelar(servicio._id)}
                            className="px-3 bg-red-50 text-red-600 border border-red-100 rounded-lg hover:bg-red-100 transition"
                            title="Cancelar solicitud"
                        >
                            <XCircle size={18} />
                        </button>
                    )}

                    {/* botón valorar (solo finalizados sin valorar) */}
                    {esValoracion && (
                        <button 
                            className="flex-1 bg-yellow-400 text-white py-2 rounded-lg text-sm font-bold hover:bg-yellow-500 transition shadow-sm"
                            onClick={() => setServicioAValorar(servicio._id)} 
                        >
                            Calificar
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-6xl mx-auto p-4 sm:p-6 pb-24">
            
            {/* buscador y filtros */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Mis Solicitudes</h1>
                <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
                    {ESTADOS.map((est) => (
                        <button
                            key={est.key}
                            onClick={() => handleCambiarEstado(est.key)}
                            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all border
                                ${estadoActual === est.key 
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                        >
                            {est.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* sección alertas (pendientes de valoración) */}
            {pendientesValoracion.length > 0 && (
                <div className="mb-8 animate-fade-in-down">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 flex items-start gap-3">
                        <AlertCircle className="text-yellow-600 mt-0.5 flex-shrink-0" size={20} />
                        <div>
                            <h3 className="font-bold text-yellow-800">¡Trabajos finalizados!</h3>
                            <p className="text-yellow-700 text-sm">Tienes servicios pendientes de calificar.</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pendientesValoracion.map(serv => (
                            <ServiceCard key={serv._id} servicio={serv} esValoracion={true} />
                        ))}
                    </div>
                    <div className="my-8 border-b border-gray-200"></div>
                </div>
            )}

            {/* listado principal */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-56 bg-gray-100 rounded-xl animate-pulse"></div>
                    ))}
                </div>
            ) : servicios.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up mb-6">
                        {servicios.map((servicio) => (
                            <ServiceCard key={servicio._id} servicio={servicio} />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-4 mt-8">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                <ArrowLeft size={16} /> Anterior
                            </button>
                            
                            <span className="text-sm text-gray-600 font-medium">
                                Página {page} de {totalPages}
                            </span>

                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                Siguiente <ArrowRight size={16} />
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <div className="inline-block p-4 bg-white rounded-full shadow-sm mb-4">
                        <Filter size={32} className="text-gray-300" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-700">No hay solicitudes {estadoActual}s</h3>
                    <p className="text-gray-500 text-sm mt-1">No se encontraron registros en esta categoría.</p>
                </div>
            )}

            {/* modales */}
            {servicioAValorar && (
                <Valorar 
                    servicioId={servicioAValorar}
                    onClose={() => setServicioAValorar(null)}
                    onSuccess={() => {
                        fetchServicios(); //recargar al finalizar la valoración
                        setServicioAValorar(null);
                    }}
                />
            )}

        </div>
    );
};

export default SolicitudesRealizadas;