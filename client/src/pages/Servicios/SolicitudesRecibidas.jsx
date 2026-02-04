import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import serviciosService from '../../utils/Services/servicios.service';
import Swal from 'sweetalert2';
import { 
    Calendar, Clock, MapPin, User, ChevronRight, 
    Filter, AlertTriangle, CheckCircle, XCircle, 
    ArrowLeft, ArrowRight, Check, X
} from 'lucide-react';

const ESTADOS = [
    { key: 'pendiente', label: 'Nuevos Pedidos' },
    { key: 'aceptada', label: 'Agenda (Aceptados)' },
    { key: 'finalizada', label: 'Historial' },
    { key: 'rechazada', label: 'Rechazados' },
    { key: 'cancelado', label: 'Cancelados' }
];

const SolicitudesRecibidas = () => {
    const navigate = useNavigate();
    
    const [servicios, setServicios] = useState([]);
    const [pendientesFinalizar, setPendientesFinalizar] = useState([]);
    const [loading, setLoading] = useState(true);
    const [estadoActual, setEstadoActual] = useState('pendiente');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchServicios = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await serviciosService.obtenerServiciosProfesional({
                status: estadoActual,
                page: page,
                limit: 6
            });
            
            const responseData = data.data;
            setServicios(responseData.servicios || []);
            setPendientesFinalizar(responseData.pendientesFinalizar || []);
            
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

    const handleResponder = async (id, accion) => {
        const confirmText = accion === 'aceptada' ? 'Aceptar' : 'Rechazar';
        const confirmColor = accion === 'aceptada' ? '#3B82F6' : '#EF4444';

        const result = await Swal.fire({
            title: `¿${confirmText} solicitud?`,
            text: accion === 'aceptada' 
                ? "El cliente será notificado y el servicio agendado." 
                : "El servicio desaparecerá de tu lista de pendientes.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: `Sí, ${confirmText}`,
            confirmButtonColor: confirmColor,
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await serviciosService.responderServicio(id, { accion });
                Swal.fire('Listo', `Solicitud ${accion === 'aceptada' ? 'aceptada' : 'rechazada'} exitosamente.`, 'success');
                fetchServicios();
            } catch (error) {
                Swal.fire('Error', error.response?.data?.message || 'Hubo un error', 'error');
            }
        }
    };

    const handleFinalizar = async (id) => {
        const result = await Swal.fire({
            title: '¿Finalizar Servicio?',
            text: "Confirma que has completado el trabajo. El cliente podrá valorarte después.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, finalizar',
            confirmButtonColor: '#10B981',
            cancelButtonText: 'Aún no'
        });

        if (result.isConfirmed) {
            try {
                await serviciosService.finalizarServicio(id);
                Swal.fire('¡Excelente!', 'Servicio marcado como finalizado.', 'success');
                fetchServicios();
            } catch (error) {
                Swal.fire('Error', error.response?.data?.message || 'No se pudo finalizar', 'error');
            }
        }
    };

    // componente tarjeta de servicio
    const RequestCard = ({ servicio, esAlerta = false }) => {
        const cliente = servicio.usuarioId || {};
        const fecha = new Date(servicio.fechaHoraServicio);

        return (
            <div className={`bg-white rounded-xl shadow-sm border p-5 transition-all hover:shadow-md flex flex-col h-full
                ${esAlerta ? 'border-orange-300 ring-1 ring-orange-100' : 'border-gray-100'}`}>
                
                <div className="flex items-start gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0">
                        {cliente.foto ? (
                            <img src={cliente.foto} alt="Client" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400"><User size={20}/></div>
                        )}
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800 text-sm sm:text-base line-clamp-1">
                            {cliente.nombre} {cliente.apellido}
                        </h3>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <MapPin size={10} /> {servicio.clienteDireccion || 'En tu local'}
                        </p>
                    </div>
                </div>

                {/* fecha y descripción */}
                <div className="space-y-3 mb-4 flex-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-blue-700 bg-blue-50 px-3 py-2 rounded-lg">
                        <Calendar size={16} />
                        <span className="capitalize">
                            {fecha.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}
                        </span>
                        <span className="text-blue-300">|</span>
                        <Clock size={16} />
                        <span>
                            {fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-3 italic bg-gray-50 p-3 rounded border border-gray-100">
                        "{servicio.descripcion}"
                    </p>
                </div>

                {/* botones de acción */}
                <div className="mt-auto pt-3 border-t border-gray-100 grid gap-2">
                    
                    {/* acciones para pendientes */}
                    {!esAlerta && servicio.estado === 'pendiente' && (
                        <div className="grid grid-cols-2 gap-2">
                            <button 
                                onClick={() => handleResponder(servicio._id, 'rechazada')}
                                className="flex items-center justify-center gap-1 bg-red-50 text-red-600 border border-red-100 py-2 rounded-lg text-sm font-bold hover:bg-red-100 transition"
                            >
                                <X size={16}/> Rechazar
                            </button>
                            <button 
                                onClick={() => handleResponder(servicio._id, 'aceptada')}
                                className="flex items-center justify-center gap-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition shadow-sm"
                            >
                                <Check size={16}/> Aceptar
                            </button>
                        </div>
                    )}

                    {esAlerta && (
                        <button 
                            onClick={() => handleFinalizar(servicio._id)}
                            className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-600 transition shadow-sm"
                        >
                            <CheckCircle size={18}/> Marcar Finalizado
                        </button>
                    )}

                    <button 
                        onClick={() => navigate(`/detalle-servicio/${servicio._id}`)}
                        className="w-full flex items-center justify-center gap-1 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                    >
                        Ver Detalles <ChevronRight size={14}/>
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-6xl mx-auto p-4 sm:p-6 pb-24">
            
            {/* bucador y filtros */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Solicitudes Recibidas</h1>
                <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
                    {ESTADOS.map((est) => (
                        <button
                            key={est.key}
                            onClick={() => { setEstadoActual(est.key); setPage(1); }}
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

            {/* seccion para alertas (servicios por finalizar) */}
            {pendientesFinalizar.length > 0 && (
                <div className="mb-8 animate-fade-in-down">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4 flex items-start gap-3">
                        <AlertTriangle className="text-orange-600 mt-0.5 flex-shrink-0" size={20} />
                        <div>
                            <h3 className="font-bold text-orange-800">Servicios Pendientes de Finalizar</h3>
                            <p className="text-orange-700 text-sm">La hora de estos servicios ya pasó. Si ya realizaste el trabajo, márcalos como finalizados.</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pendientesFinalizar.map(serv => (
                            <RequestCard key={serv._id} servicio={serv} esAlerta={true} />
                        ))}
                    </div>
                    <div className="my-8 border-b border-gray-200"></div>
                </div>
            )}

            {/* listado principal */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-64 bg-gray-100 rounded-xl animate-pulse"></div>
                    ))}
                </div>
            ) : servicios.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up mb-6">
                        {servicios.map((servicio) => (
                            <RequestCard key={servicio._id} servicio={servicio} />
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
                    <h3 className="text-lg font-bold text-gray-700">Sin solicitudes {estadoActual}s</h3>
                    <p className="text-gray-500 text-sm mt-1">No hay servicios para mostrar en esta sección.</p>
                </div>
            )}
        </div>
    );
};

export default SolicitudesRecibidas;