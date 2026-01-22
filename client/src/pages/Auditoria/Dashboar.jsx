import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { auditService } from '../../utils/Services/audit.service.js';
import { 
    ShieldAlert, 
    FileText, 
    Search, 
    Filter, 
    Eye, 
    RotateCcw,
    Activity,
    Info
} from 'lucide-react';
import DetalleLog from './components/DetalleLog'; 

const Dashboard = () => {
    const [logs, setLogs] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [selectedLog, setSelectedLog] = useState(null); 
    
    const [filtros, setFiltros] = useState({
        search: '',
        accion: '',
        entidad: '',
        fechaInicio: '',
        fechaFin: '',
        page: 1,
        limit: 10
    });

    const [paginacion, setPaginacion] = useState({
        total: 0,
        pages: 1
    });

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        try {
            const paramsLimpios = Object.fromEntries(
                Object.entries(filtros).filter(([, v]) => v !== '')
            );

            const response = await auditService.getLogs(paramsLimpios);
            
            const logsData = response.data?.data?.logs;
            const paginationData = response.data?.data?.pagination;

            if (Array.isArray(logsData)) {
                setLogs(logsData);
            } else {
                setLogs([]); 
            }
            
            setPaginacion({
                total: paginationData?.totalLogs || 0,
                pages: paginationData?.totalPages || 1
            });

        } catch (error) {
            console.error("Error cargando logs:", error);
            setLogs([]); 
        } finally {
            setLoading(false);
        }
    }, [filtros]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const handleInputChange = (e) => {
        setFiltros({ ...filtros, [e.target.name]: e.target.value });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setFiltros({ ...filtros, page: 1 });
        fetchLogs();
    };

    const limpiarFiltros = () => {
        setFiltros({
            search: '',
            accion: '',
            entidad: '',
            fechaInicio: '',
            fechaFin: '',
            page: 1,
            limit: 10
        });
        setTimeout(fetchLogs, 100); 
    };

    const getColorAccion = (accion) => {
        const map = {
            'CREACION': 'bg-green-100 text-green-800',
            'ELIMINACION': 'bg-red-100 text-red-800',
            'ACTUALIZACION': 'bg-blue-100 text-blue-800',
            'LOGIN': 'bg-gray-100 text-gray-800',
            'BLOQUEO': 'bg-orange-100 text-orange-800',
            'SEGURIDAD': 'bg-purple-100 text-purple-800',
        };
        return map[accion] || 'bg-gray-50 text-gray-600';
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            
            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <Activity className="text-blue-600"/> Dashboard de Auditoría
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Registro de eventos y gestión de moderación.</p>
                </div>
                
                <div className="flex gap-3">
                    <Link to="/reportes" className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-50 text-gray-700 transition">
                        <ShieldAlert size={18} className="text-red-500" />
                        <span>Ver Reportes</span>
                    </Link>
                    <Link to="/apelaciones" className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-50 text-gray-700 transition">
                        <FileText size={18} className="text-orange-500" />
                        <span>Ver Apelaciones</span>
                    </Link>
                </div>
            </div>

            {/* Filtros */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    
                    {/* Búsqueda */}
                    <div className="md:col-span-3">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Buscar (Actor, Detalle)</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                            <input 
                                type="text" 
                                name="search"
                                value={filtros.search}
                                onChange={handleInputChange}
                                placeholder="Buscar..." 
                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>

                    {/* acción */}
                    <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Acción</label>
                        <select 
                            name="accion" 
                            value={filtros.accion} 
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        >
                            <option value="">Todas</option>
                            <option value="CREACION">Creación</option>
                            <option value="ACTUALIZACION">Actualización</option>
                            <option value="ELIMINACION">Eliminación</option>
                            <option value="SEGURIDAD">Seguridad</option>
                        </select>
                    </div>

                    {/* entidad */}
                    <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Entidad</label>
                        <select 
                            name="entidad" 
                            value={filtros.entidad} 
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        >
                            <option value="">Todas</option>
                            <option value="Usuario">Usuario</option>
                            <option value="Servicio">Servicio</option>
                            <option value="Reporte">Reporte</option>
                        </select>
                    </div>

                    {/* fechas */}
                    <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Desde</label>
                        <input 
                            type="date" 
                            name="fechaInicio"
                            value={filtros.fechaInicio}
                            onChange={handleInputChange}
                            className="w-full px-2 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Hasta</label>
                        <input 
                            type="date" 
                            name="fechaFin"
                            value={filtros.fechaFin}
                            onChange={handleInputChange}
                            className="w-full px-2 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    {/* botones */}
                    <div className="md:col-span-1 flex gap-2">
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition" title="Aplicar Filtros">
                            <Filter size={20} />
                        </button>
                        <button type="button" onClick={limpiarFiltros} className="bg-gray-100 hover:bg-gray-200 text-gray-600 p-2 rounded-lg transition" title="Limpiar">
                            <RotateCcw size={20} />
                        </button>
                    </div>
                </form>
            </div>

            {/* tabla de logs */}
            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                                <th className="px-6 py-4">Fecha</th>
                                <th className="px-6 py-4">Actor</th>
                                <th className="px-6 py-4">Acción</th>
                                <th className="px-6 py-4">Entidad</th>
                                <th className="px-6 py-4">Detalles</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-10">
                                        <div className="flex justify-center items-center gap-2 text-gray-500">
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                                            Cargando eventos...
                                        </div>
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-10 text-gray-500">
                                        No se encontraron registros.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log._id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-700">
                                                    {new Date(log.createdAt).toLocaleDateString()}
                                                </span>
                                                <span className="text-xs">
                                                    {new Date(log.createdAt).toLocaleTimeString()}
                                                </span>
                                            </div>
                                        </td>
                                        
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {log.usu_id ? (
                                                <Link 
                                                    to={`/detalle-usuario/${log.usu_id._id}`} 
                                                    className="text-blue-600 hover:text-blue-800 font-medium hover:underline flex items-center gap-1"
                                                    title={log.usu_id.nombre ? `${log.usu_id.nombre} ${log.usu_id.apellido}` : ''}
                                                >
                                                    {log.usu_id.email}
                                                </Link>
                                            ) : (
                                                <span className="text-gray-400 italic">Sistema / Visitante</span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${getColorAccion(log.accion)}`}>
                                                {log.accion}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {log.entidad}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={log.detalles}>
                                            {log.detalles}
                                        </td>

                                        <td className="px-6 py-4 text-right whitespace-nowrap">
                                            <div className="flex justify-end gap-2">
                                                {/* boton de ver detalles */}
                                                <button 
                                                    onClick={() => setSelectedLog(log._id)}
                                                    className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full transition"
                                                    title="Ver detalles completos del evento"
                                                >
                                                    <Info size={18} />
                                                </button>

                                                {/* boton de ver perfil del actor (si existe) */}
                                                {log.usu_id && (
                                                    <Link 
                                                        to={`/detalle-usuario/${log.usu_id._id}`}
                                                        className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-full transition"
                                                        title="Ir al perfil del actor"
                                                    >
                                                        <Eye size={18} />
                                                    </Link>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                    <span className="text-sm text-gray-500">
                        Página {filtros.page} de {paginacion.pages}
                    </span>
                    <div className="flex gap-2">
                        <button 
                            disabled={filtros.page <= 1}
                            onClick={() => setFiltros(prev => ({...prev, page: prev.page - 1}))}
                            className="px-3 py-1 bg-white border rounded hover:bg-gray-100 disabled:opacity-50 text-sm"
                        >
                            Anterior
                        </button>
                        <button 
                            disabled={filtros.page >= paginacion.pages}
                            onClick={() => setFiltros(prev => ({...prev, page: prev.page + 1}))}
                            className="px-3 py-1 bg-white border rounded hover:bg-gray-100 disabled:opacity-50 text-sm"
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            </div>

            {/* modal de detalles */}
            {selectedLog && (
                <DetalleLog 
                    logId={selectedLog}
                    onClose={() => setSelectedLog(null)} 
                />
            )}

        </div>
    );
};

export default Dashboard;