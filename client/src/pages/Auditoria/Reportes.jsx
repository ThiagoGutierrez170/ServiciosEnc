import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { auditService } from '../../utils/Services/audit.service.js';
import { 
    ShieldAlert, 
    Filter, 
    CheckCircle, 
    Clock, 
    Eye, 
    User, 
    ArrowRight,
    ChevronLeft,
    ChevronRight 
} from 'lucide-react';

const Reportes = () => {
    const [reportes, setReportes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtroEstado, setFiltroEstado] = useState('pendiente'); 

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalDocs, setTotalDocs] = useState(0);

    const fetchReportes = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                estado: filtroEstado || undefined,
                page: page,
                limit: 10
            };
            
            const { data } = await auditService.getReportes(params);
            
            setReportes(data.data.reportes || []);
            
            if (data.data.pagination) {
                setTotalPages(data.data.pagination.totalPages);
                setTotalDocs(data.data.pagination.totalReportes);
            }
        } catch (error) {
            console.error("Error al cargar reportes:", error);
        } finally {
            setLoading(false);
        }
    }, [filtroEstado, page]);

    useEffect(() => {
        setPage(1);
    }, [filtroEstado]);

    useEffect(() => {
        fetchReportes();
    }, [fetchReportes]);


    const getBadgeColor = (estado) => {
        return estado === 'pendiente' 
            ? 'bg-yellow-100 text-yellow-800 border-yellow-200' 
            : 'bg-green-100 text-green-800 border-green-200';
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <ShieldAlert className="text-red-600"/> Gestión de Reportes
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Denuncias realizadas por usuarios sobre servicios o comportamientos.
                    </p>
                </div>
            </div>

            {/* tabs de filtro */}
            <div className="w-full flex justify-center border-b border-gray-200 mb-6">
                <nav className="flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setFiltroEstado('pendiente')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
                            filtroEstado === 'pendiente'
                                ? 'border-red-500 text-red-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        <Clock size={16} /> Pendientes
                    </button>
                    <button
                        onClick={() => setFiltroEstado('procesado')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
                            filtroEstado === 'procesado'
                                ? 'border-green-500 text-green-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        <CheckCircle size={16} /> Procesados
                    </button>
                    <button
                        onClick={() => setFiltroEstado('')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
                            filtroEstado === ''
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        <Filter size={16} /> Todos
                    </button>
                </nav>
            </div>

            {/* tabla de reportes */}
            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                                <th className="px-6 py-4 w-32">Fecha</th>
                                <th className="px-6 py-4 w-1/5">Denunciante</th>
                                <th className="px-2 py-4 w-10"></th>
                                <th className="px-6 py-4 w-1/5">Denunciado</th>
                                <th className="px-6 py-4 min-w-[450px]">Motivo del Reporte</th>
                                <th className="px-6 py-4 w-32">Estado</th>
                                <th className="px-6 py-4 w-20 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-10 text-gray-500">
                                        Cargando reportes...
                                    </td>
                                </tr>
                            ) : reportes.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-10 text-gray-500">
                                        No se encontraron reportes en esta categoría.
                                    </td>
                                </tr>
                            ) : (
                                reportes.map((reporte) => (
                                    <tr key={reporte._id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600 align-top">
                                            {new Date(reporte.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            {reporte.usuarioReporterId ? (
                                                <Link to={`/detalle-usuario/${reporte.usuarioReporterId._id}`} className="group">
                                                    <div className="flex items-center gap-2">
                                                        <div className="bg-blue-50 p-1.5 rounded-full text-blue-600">
                                                            <User size={14} />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-800 group-hover:text-blue-600 transition">
                                                                {reporte.usuarioReporterId.nombre} {reporte.usuarioReporterId.apellido}
                                                            </p>
                                                            <p className="text-xs text-gray-500 capitalize">{reporte.usuarioReporterId.rol}</p>
                                                        </div>
                                                    </div>
                                                </Link>
                                            ) : <span className="text-gray-400 italic">Usuario eliminado</span>}
                                        </td>
                                        <td className="px-2 py-4 text-center text-gray-400 align-top pt-6">
                                            <ArrowRight size={16} />
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            {reporte.usuarioReportedId ? (
                                                <Link to={`/detalle-usuario/${reporte.usuarioReportedId._id}`} className="group">
                                                    <div className="flex items-center gap-2">
                                                        <div className="bg-red-50 p-1.5 rounded-full text-red-600">
                                                            <User size={14} />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-800 group-hover:text-red-600 transition">
                                                                {reporte.usuarioReportedId.nombre} {reporte.usuarioReportedId.apellido}
                                                            </p>
                                                            <p className="text-xs text-gray-500 capitalize">{reporte.usuarioReportedId.rol}</p>
                                                        </div>
                                                    </div>
                                                </Link>
                                            ) : <span className="text-gray-400 italic">Usuario eliminado</span>}
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            <div className="text-gray-700 text-sm whitespace-normal break-words leading-relaxed">
                                                {reporte.motivo}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase border ${getBadgeColor(reporte.estado)}`}>
                                                {reporte.estado}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right align-top">
                                            <Link 
                                                to={`/detalle-reporte/${reporte._id}`}
                                                className="inline-flex items-center justify-center p-2 bg-gray-100 hover:bg-blue-50 text-gray-600 hover:text-blue-600 rounded-lg transition"
                                                title="Ver detalles completos"
                                            >
                                                <Eye size={18} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                        Mostrando página <span className="font-medium">{page}</span> de <span className="font-medium">{totalPages}</span>. Total: {totalDocs} reportes.
                    </span>
                    
                    <div className="flex gap-2">
                        <button 
                            disabled={page <= 1}
                            onClick={() => setPage(prev => prev - 1)}
                            className="px-3 py-1.5 bg-white border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-1 transition"
                        >
                            <ChevronLeft size={16} /> Anterior
                        </button>
                        <button 
                            disabled={page >= totalPages}
                            onClick={() => setPage(prev => prev + 1)}
                            className="px-3 py-1.5 bg-white border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-1 transition"
                        >
                            Siguiente <ChevronRight size={16} />
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Reportes;