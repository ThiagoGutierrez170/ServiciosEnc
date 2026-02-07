import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { auditService } from '../../utils/Services/audit.service.js';
import Swal from 'sweetalert2';
import { 
    ShieldAlert, 
    User, 
    ArrowLeft, 
    Calendar, 
    Mail, 
    Briefcase,
    CheckCircle,
    AlertTriangle,
    ExternalLink
} from 'lucide-react';

const DetalleReporte = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [reporte, setReporte] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchReporte = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await auditService.getReporteById(id);
            setReporte(data.data.reporte);
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudo cargar el reporte', 'error');
            navigate('/reportes');
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        fetchReporte();
    }, [fetchReporte]);

    const handleMarcarProcesado = async () => {
        const result = await Swal.fire({
            title: '¿Marcar como Procesado?',
            text: "Esto indicará que el reporte ha sido revisado y cerrado.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10B981',
            confirmButtonText: 'Sí, cerrar reporte',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await auditService.updateReporteStatus(id, 'procesado');
                await Swal.fire('Listo', 'El reporte ha sido marcado como procesado.', 'success');
                fetchReporte();
            } catch (error) {
                console.error(error);
                Swal.fire('Error', 'No se pudo actualizar el reporte', 'error');
            }
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-500">Cargando detalles...</div>;
    if (!reporte) return null;

    const isPending = reporte.estado === 'pendiente';

    return (
        <div className="max-w-6xl mx-auto p-6 space-y-6 pb-20">
            
            <div className="flex justify-between items-center">
                <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-blue-600 transition">
                    <ArrowLeft size={18} className="mr-1"/> Volver a Reportes
                </button>
                
                <span className={`px-3 py-1 rounded-full text-sm font-bold uppercase border flex items-center gap-2
                    ${isPending 
                        ? 'bg-yellow-100 text-yellow-800 border-yellow-200' 
                        : 'bg-green-100 text-green-800 border-green-200'}`}>
                    {isPending ? <AlertTriangle size={14}/> : <CheckCircle size={14}/>}
                    {reporte.estado}
                </span>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <ShieldAlert className="text-red-600"/> Detalle del Reporte
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">ID: <span className="font-mono">{reporte._id}</span></p>
                    <p className="text-gray-500 text-sm">Creado el: {new Date(reporte.createdAt).toLocaleString()}</p>
                </div>

                {isPending && (
                    <button 
                        onClick={handleMarcarProcesado}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium transition flex items-center gap-2"
                    >
                        <CheckCircle size={18} /> Marcar como Resuelto
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
                <div className="space-y-6">        
                    {/* el denunciante */}
                    <div className="bg-white rounded-xl shadow-md border border-blue-100 overflow-hidden">
                        <div className="bg-blue-50 px-6 py-3 border-b border-blue-100 flex justify-between items-center">
                            <h3 className="font-bold text-blue-800 flex items-center gap-2">
                                <User size={18}/> Denunciante
                            </h3>
                            <span className="text-xs text-blue-600 font-medium bg-blue-200 px-2 py-0.5 rounded">Reporter</span>
                        </div>
                        <div className="p-6">
                            {reporte.usuarioReporterId ? (
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-lg font-bold text-gray-800">
                                            {reporte.usuarioReporterId.nombre} {reporte.usuarioReporterId.apellido}
                                        </p>
                                        <p className="text-sm text-gray-500">{reporte.usuarioReporterId.email}</p>
                                    </div>
                                    <div className="pt-2">
                                        <Link 
                                            to={`/detalle-usuario/${reporte.usuarioReporterId._id}`}
                                            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                                        >
                                            Ver Perfil Completo <ExternalLink size={14}/>
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-400 italic">Usuario eliminado del sistema.</p>
                            )}
                        </div>
                    </div>

                    {/* fecha y hora del reporte */}
                    <div className="hidden lg:flex justify-center text-gray-300">
                        ↓ Reportó a ↓
                    </div>

                    {/* el denunciado */}
                    <div className="bg-white rounded-xl shadow-md border border-red-100 overflow-hidden">
                        <div className="bg-red-50 px-6 py-3 border-b border-red-100 flex justify-between items-center">
                            <h3 className="font-bold text-red-800 flex items-center gap-2">
                                <User size={18}/> Denunciado
                            </h3>
                            <span className="text-xs text-red-600 font-medium bg-red-200 px-2 py-0.5 rounded">Reported</span>
                        </div>
                        <div className="p-6">
                            {reporte.usuarioReportedId ? (
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-lg font-bold text-gray-800">
                                            {reporte.usuarioReportedId.nombre} {reporte.usuarioReportedId.apellido}
                                        </p>
                                        <p className="text-sm text-gray-500">{reporte.usuarioReportedId.email}</p>
                                        <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-600 uppercase border">
                                            Rol: {reporte.usuarioReportedId.rol}
                                        </span>
                                    </div>
                                    <div className="pt-2 border-t border-gray-100 mt-2">
                                        <p className="text-xs text-gray-400 mb-2">Acciones rápidas:</p>
                                        <Link 
                                            to={`/detalle-usuario/${reporte.usuarioReportedId._id}`}
                                            className="w-full block text-center bg-white border border-red-200 text-red-600 hover:bg-red-50 py-2 rounded-lg text-sm font-medium transition"
                                        >
                                            Gestionar Sanción / Bloqueo
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-400 italic">Usuario eliminado del sistema.</p>
                            )}
                        </div>
                    </div>

                </div>

                {/* detalles del reporte */}
                <div className="lg:col-span-2 space-y-6">
                    
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 h-full">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <ShieldAlert size={20} className="text-gray-600"/> Contenido del Reporte
                            </h3>
                        </div>
                        
                        <div className="p-6 space-y-8">
                            
                            {/* motivo principal */}
                            <div>
                                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Motivo de la denuncia</h4>
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <p className="text-gray-800 text-base leading-relaxed whitespace-pre-wrap break-words">
                                        {reporte.motivo}
                                    </p>
                                </div>
                            </div>

                            {/* contexto del servicio */}
                            {reporte.servicioId && (
                                <div>
                                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
                                        <Briefcase size={16}/> Servicio Relacionado
                                    </h4>
                                    <div className="border border-gray-200 rounded-lg p-4 flex flex-col gap-2 bg-white">
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                                            <span className="font-medium text-gray-800">
                                                {reporte.servicioId.descripcion || 'Sin descripción disponible'}
                                            </span>
                                            {reporte.servicioId.fechaHoraServicio && (
                                                <span className="text-sm text-gray-500 flex items-center gap-1 bg-gray-100 px-2 py-1 rounded">
                                                    <Calendar size={14}/> 
                                                    {new Date(reporte.servicioId.fechaHoraServicio).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400 font-mono mt-1">ID Servicio: {reporte.servicioId._id}</p>
                                    </div>
                                </div>
                            )}

                            {/* informacion Adicional / Metadatos */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                                <div>
                                    <p className="text-xs text-gray-400">Fecha del incidente (creación reporte)</p>
                                    <p className="text-sm font-medium text-gray-700">{new Date(reporte.createdAt).toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400">Última actualización</p>
                                    <p className="text-sm font-medium text-gray-700">{new Date(reporte.updatedAt).toLocaleString()}</p>
                                </div>
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default DetalleReporte;