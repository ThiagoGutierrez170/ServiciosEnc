import { useState, useEffect } from 'react';
import { auditService } from '../../../utils/Services/audit.service.js';
import { X, Calendar, User, Activity, Database, FileText } from 'lucide-react';
import AuditDataViewer from './AuditDataViewer'; 

const DetalleLog = ({ logId, onClose }) => {
    const [log, setLog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetalle = async () => {
            try {
                const { data } = await auditService.getLogById(logId);
                setLog(data.data);
            } catch (err) {
                console.error(err);
                setError('No se pudo cargar la información del evento.');
            } finally {
                setLoading(false);
            }
        };

        if (logId) fetchDetalle();
    }, [logId]);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString('es-ES', { 
            dateStyle: 'full', timeStyle: 'medium' 
        });
    };

    if (!logId) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                
                <div className="bg-gray-900 p-4 flex justify-between items-center text-white shadow-md">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <Activity size={20} className="text-blue-400" /> 
                        Detalle del Evento
                    </h2>
                    <button onClick={onClose} className="hover:bg-gray-700 p-1.5 rounded-full transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                    
                    {loading ? (
                        <div className="flex justify-center items-center h-40">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : error ? (
                        <div className="text-center text-red-500 py-10 bg-red-50 rounded-lg border border-red-100">
                            {error}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                                    <p className="text-xs text-blue-600 font-bold uppercase mb-1 flex items-center gap-1">
                                        <Calendar size={14}/> Fecha y Hora
                                    </p>
                                    <p className="text-gray-800 text-sm font-medium">
                                        {formatDate(log.createdAt)}
                                    </p>
                                </div>

                                <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                                    <p className="text-xs text-purple-600 font-bold uppercase mb-1 flex items-center gap-1">
                                        <User size={14}/> Actor Responsable
                                    </p>
                                    <div className="text-gray-800 text-sm">
                                        {log.usu_id ? (
                                            <div className="flex flex-col">
                                                <span className="font-semibold">{log.usu_id.nombre} {log.usu_id.apellido}</span>
                                                <span className="text-xs text-gray-600">{log.usu_id.email}</span>
                                                <span className="text-[10px] text-gray-400 font-mono mt-0.5">Rol: {log.usu_id.rol}</span>
                                            </div>
                                        ) : (
                                            <span className="italic font-medium text-gray-500">Sistema / Anónimo</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                    <FileText size={16} /> Descripción
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-gray-700 text-sm leading-relaxed">
                                    {log.detalles || 'Sin descripción.'}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                    <Database size={16} /> Datos de Auditoría
                                </div>
                                <div className="bg-white">
                                    {/* se muestran los datos ocultos que venía en la lista */}
                                    <AuditDataViewer data={log.datos} />
                                </div>
                            </div>

                            {/* información de ID */}
                            <div className="pt-4 border-t border-gray-100">
                                <p className="text-[10px] text-gray-400 font-mono text-center">
                                    Log ID: {log._id} | Entidad: {log.entidad} 
                                    {log.objeto_id ? ` | Objeto ID: ${log.objeto_id}` : ''}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
                    <button onClick={onClose} className="px-5 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 rounded-lg transition text-sm font-medium shadow-sm">
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DetalleLog;