import { useEffect, useState, useCallback } from 'react';
import { auditService } from '../../utils/Services/audit.service.js';
import { 
    FileText, 
    CheckCircle, 
    XCircle, 
    Clock, 
    Filter,
    MessageSquare 
} from 'lucide-react';
import ResponderApelacion from './components/ResponderApelacion';

const Apelaciones = () => {
    const [apelaciones, setApelaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtroEstado, setFiltroEstado] = useState('pendiente'); 
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    
    const [selectedApelacion, setSelectedApelacion] = useState(null);

    const fetchApelaciones = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: 10,
                estado: filtroEstado === 'pendiente' ? 'pendiente' : ['aceptada', 'rechazada']
            };

            const { data } = await auditService.getApelaciones(params);
            
            setApelaciones(data.data.apelaciones || []);
            setTotalPages(data.data.pagination.totalPages || 1);

        } catch (error) {
            console.error("Error cargando apelaciones:", error);
        } finally {
            setLoading(false);
        }
    }, [page, filtroEstado]);

    useEffect(() => {
        fetchApelaciones();
    }, [fetchApelaciones]);

    const getBadgeColor = (estado) => {
        switch (estado) {
            case 'pendiente': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'aceptada': return 'bg-green-100 text-green-800 border-green-200';
            case 'rechazada': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <FileText className="text-orange-600"/> Gestión de Apelaciones
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Revisa las solicitudes de desbloqueo de usuarios sancionados.
                    </p>
                </div>
            </div>

            {/* Tabs de Filtro */}
            <div className="flex border-b border-gray-200">
                <button
                    onClick={() => { setFiltroEstado('pendiente'); setPage(1); }}
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2
                        ${filtroEstado === 'pendiente' 
                            ? 'border-orange-500 text-orange-600 bg-orange-50' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                    <Clock size={16} /> Pendientes
                </button>
                <button
                    onClick={() => { setFiltroEstado('historial'); setPage(1); }}
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2
                        ${filtroEstado === 'historial' 
                            ? 'border-blue-500 text-blue-600 bg-blue-50' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                    <Filter size={16} /> Historial (Resueltas)
                </button>
            </div>

            {/* tabla */}
            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                                <th className="px-6 py-4">Usuario</th>
                                <th className="px-6 py-4">Fecha Solicitud</th>
                                <th className="px-6 py-4 min-w-[300px]">Motivo Apelación</th>
                                <th className="px-6 py-4">Estado</th>
                                <th className="px-6 py-4 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-10 text-gray-500">
                                        Cargando apelaciones...
                                    </td>
                                </tr>
                            ) : apelaciones.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-10 text-gray-500">
                                        No hay apelaciones en esta categoría.
                                    </td>
                                </tr>
                            ) : (
                                apelaciones.map((item) => (
                                    <tr key={item.apelacionId} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 align-top"> 
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-800">
                                                    {item.usuario.nombre} {item.usuario.apellido}
                                                </span>
                                                <span className="text-xs text-gray-500">{item.usuario.email}</span>
                                                <span className="text-xs text-gray-400 mt-1">Rol: {item.usuario.rol}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 align-top">
                                            {new Date(item.fecha).toLocaleDateString()} <br/>
                                            <span className="text-xs text-gray-400">{new Date(item.fecha).toLocaleTimeString()}</span>
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            <div className="max-w-2xl text-sm text-gray-700 whitespace-normal break-words">
                                                {item.motivo}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getBadgeColor(item.estado)}`}>
                                                {item.estado.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right align-top">
                                            {item.estado === 'pendiente' ? (
                                                <button 
                                                    onClick={() => setSelectedApelacion(item)}
                                                    className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm transition shadow-sm"
                                                >
                                                    <MessageSquare size={16} /> Responder
                                                </button>
                                            ) : (
                                                <span className="text-gray-400 text-xs italic">Cerrado</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                    <span className="text-sm text-gray-500">Página {page} de {totalPages}</span>
                    <div className="flex gap-2">
                        <button 
                            disabled={page <= 1}
                            onClick={() => setPage(prev => prev - 1)}
                            className="px-3 py-1 bg-white border rounded hover:bg-gray-100 disabled:opacity-50 text-sm"
                        >
                            Anterior
                        </button>
                        <button 
                            disabled={page >= totalPages}
                            onClick={() => setPage(prev => prev + 1)}
                            className="px-3 py-1 bg-white border rounded hover:bg-gray-100 disabled:opacity-50 text-sm"
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            </div>

            {/* modal de respuesta */}
            {selectedApelacion && (
                <ResponderApelacion 
                    apelacion={selectedApelacion}
                    onClose={() => setSelectedApelacion(null)}
                    onSuccess={() => {
                        fetchApelaciones();
                        setSelectedApelacion(null);
                    }}
                />
            )}

        </div>
    );
};

export default Apelaciones;