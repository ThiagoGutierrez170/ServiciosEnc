import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { profesionalesService } from '../../utils/Services/profesionales.service';
import { 
    Search, 
    Briefcase, 
    MapPin, 
    Star, 
    User, 
    ChevronLeft, 
    ChevronRight,
    FilterX
} from 'lucide-react';

const RUBROS = ['Electricista', 'Mecánico', 'Plomero', 'Carpintero', 'Pintor', 'Albañil', 'Jardinero'];

const BuscarProfesionales = () => {
    const navigate = useNavigate();
    
    const [profesionales, setProfesionales] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [filtroRubro, setFiltroRubro] = useState('');
    
    const [busquedaTexto, setBusquedaTexto] = useState(''); 
    const [busquedaAplicada, setBusquedaAplicada] = useState(''); 
    
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalDocs, setTotalDocs] = useState(0);

    const fetchProfesionales = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: 9,
                rubro: filtroRubro || undefined,
                search: busquedaAplicada || undefined 
            };

            const { data } = await profesionalesService.listarProfesionales(params);
            
            setProfesionales(data.data.profesionales || []);
            setTotalPages(data.data.pagination.totalPages);
            setTotalDocs(data.data.pagination.total);

        } catch (error) {
            console.error("Error al cargar:", error);
        } finally {
            setLoading(false);
        }
    }, [page, filtroRubro, busquedaAplicada]);

    useEffect(() => {
        fetchProfesionales();
    }, [fetchProfesionales]);

    const handleRubroChange = (e) => {
        setFiltroRubro(e.target.value);
        setPage(1); 
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        setBusquedaAplicada(busquedaTexto); 
    };

    const handleLimpiar = () => {
        setFiltroRubro('');
        setBusquedaTexto('');
        setBusquedaAplicada('');
        setPage(1);
    };

    const handleVerPerfil = (id) => {
        navigate(`/visualizar-profesional/${id}`);
    };

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-24">
            
            {/* Barra de búsqueda y filtros */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
                <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <Search className="text-blue-600" /> Buscar Profesionales
                </h1>
                
                <form onSubmit={handleSearchSubmit} className="flex flex-col lg:flex-row gap-4">
                    
                    <div className="flex-1 relative w-full">
                        <input
                            type="text"
                            placeholder="Buscar por nombre, servicio o barrio..."
                            value={busquedaTexto}
                            onChange={(e) => setBusquedaTexto(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                        />
                        <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
                    </div>

                    {/* seleccionar rubro */}
                    <div className="relative w-full lg:w-1/4 min-w-0">
                        <select
                            value={filtroRubro}
                            onChange={handleRubroChange}
                            className="w-full pl-10 pr-8 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white text-gray-700 cursor-pointer truncate"
                        >
                            <option value="">Todos los rubros</option>
                            {RUBROS.map(r => (
                                <option key={r} value={r}>{r}</option>
                            ))}
                        </select>
                        <Briefcase className="absolute left-3 top-3.5 text-gray-400 pointer-events-none" size={18} />
                        
                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                            </svg>
                        </div>
                    </div>

                    <button 
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition shadow-sm w-full lg:w-auto"
                    >
                        Buscar
                    </button>

                    {(filtroRubro || busquedaAplicada) && (
                        <button 
                            type="button"
                            onClick={handleLimpiar}
                            className="text-red-500 hover:bg-red-50 px-4 py-3 rounded-lg font-medium transition border border-transparent hover:border-red-100 flex items-center justify-center gap-2 w-full lg:w-auto"
                        >
                            <FilterX size={18} /> <span className="lg:hidden">Limpiar Filtros</span>
                        </button>
                    )}
                </form>

                <div className="mt-4 text-sm text-gray-500 text-right">
                    Se encontraron <strong>{totalDocs}</strong> resultados
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="bg-gray-200 h-72 rounded-xl"></div>
                    ))}
                </div>
            ) : profesionales.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search size={40} className="text-gray-300" />
                    </div>
                    <h3 className="text-xl font-medium text-gray-900">No se encontraron resultados</h3>
                    <p className="text-gray-500 mt-2">Intenta ajustar los filtros o buscar con otras palabras.</p>
                    <button onClick={handleLimpiar} className="mt-4 text-blue-600 font-medium hover:underline">
                        Ver todos los profesionales
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {profesionales.map((prof) => (
                        <div 
                            key={prof._id} 
                            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group flex flex-col"
                        >
                            <div className="p-5 flex items-start gap-4 border-b border-gray-50">
                                <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200 shadow-sm">
                                    {prof.usuarioId?.foto ? (
                                        <img 
                                            src={prof.usuarioId.foto} 
                                            alt={prof.usuarioId.nombre} 
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <User size={28} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                                        {prof.usuarioId?.nombre} {prof.usuarioId?.apellido}
                                    </h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="inline-block bg-blue-50 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-blue-100">
                                            {prof.rubro}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 flex-1 flex flex-col">
                                <div className="flex items-center gap-1.5 mb-3">
                                    <Star size={18} className="text-yellow-400 fill-current" />
                                    <span className="font-bold text-gray-800">{prof.valoracionPromedio.toFixed(1)}</span>
                                    <span className="text-gray-400 text-sm">({prof.valoracionesTotales} reseñas)</span>
                                </div>
                                
                                <div className="space-y-3 mb-4">
                                    <div className="flex items-start gap-2 text-sm text-gray-600">
                                        <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                                        <span className="line-clamp-1">{prof.direccion || 'Ubicación no especificada'}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed h-10">
                                        {prof.descripcion}
                                    </p>
                                </div>
                            </div>

                            <div className="px-5 pb-5 mt-auto">
                                <button 
                                    onClick={() => handleVerPerfil(prof._id)}
                                    className="w-full bg-white border border-blue-600 text-blue-600 font-bold py-2.5 rounded-lg hover:bg-blue-600 hover:text-white transition duration-200"
                                >
                                    Ver Perfil Completo
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-12">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1 || loading}
                        className="p-2 rounded-full border border-gray-300 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition bg-white shadow-sm"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    
                    <span className="text-gray-700 font-medium bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
                        Página {page} de {totalPages}
                    </span>

                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages || loading}
                        className="p-2 rounded-full border border-gray-300 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition bg-white shadow-sm"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}

        </div>
    );
};

export default BuscarProfesionales;