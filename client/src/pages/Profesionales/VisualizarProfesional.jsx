import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { profesionalesService } from '../../utils/Services/profesionales.service';
import { useAuth } from '../../context/useAuth';
import Swal from 'sweetalert2';
import { 
    MapPin, Phone, Clock, Calendar, Briefcase, Star, 
    MessageCircle, ArrowLeft, User, MessageSquare, 
    ChevronDown, Mail, ExternalLink, FileText
} from 'lucide-react';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = DefaultIcon;

const DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const VisualizarProfesional = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [profesional, setProfesional] = useState(null);
    const [loading, setLoading] = useState(true);
    const [comentarios, setComentarios] = useState([]);
    const [loadingComentarios, setLoadingComentarios] = useState(false);
    const [pageComentarios, setPageComentarios] = useState(1);
    const [totalComentarios, setTotalComentarios] = useState(0);
    const [hasMoreComentarios, setHasMoreComentarios] = useState(false);
    const [error, setError] = useState(null);

    // Cargar profesional
    useEffect(() => {
        const fetchProfesional = async () => {
            try {
                const { data } = await profesionalesService.visualizarProfesional(id);
                setProfesional(data.perfil);
            } catch (err) {
                console.error(err);
                const msg = err.response?.data?.message || 'Error al cargar el perfil';
                setError(msg);
                if (err.response?.status === 422 || err.response?.status === 404) {
                    Swal.fire({
                        icon: 'warning', title: 'Perfil no disponible', text: msg, confirmButtonText: 'Volver al listado'
                    }).then(() => navigate('/buscar-profesionales'));
                }
            } finally { setLoading(false); }
        };
        if (id) fetchProfesional();
    }, [id, navigate]);

    // Cargar comentarios
    const fetchComentarios = useCallback(async (page) => {
        setLoadingComentarios(true);
        try {
            const { data } = await profesionalesService.valoraciones(id, { page, limit: 5 });
            if (page === 1) setComentarios(data.data.valoraciones);
            else setComentarios(prev => [...prev, ...data.data.valoraciones]);
            setTotalComentarios(data.data.total);
            setHasMoreComentarios(page < data.data.totalPages);
        } catch (error) { console.error("Error cargando comentarios:", error); } 
        finally { setLoadingComentarios(false); }
    }, [id]);

    useEffect(() => { if (id) fetchComentarios(1); }, [id, fetchComentarios]);

    const handleLoadMore = () => {
        const nextPage = pageComentarios + 1;
        setPageComentarios(nextPage);
        fetchComentarios(nextPage);
    };

    const handleSolicitarServicio = () => {
        navigate('/crear-servicio', { 
            state: { profesional: profesional } 
        });
    };

    // Manejar contacto por WhatsApp
    const handleWhatsApp = () => {
        if (!profesional?.telefono) return;
        let phone = profesional.telefono.replace(/\D/g, '');
        if (phone.startsWith('09')) phone = '595' + phone.substring(1);
        const message = `Hola ${profesional.usuarioId.nombre}.`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    };

    // Manejar ubicacion en Google Maps
    const handleOpenMap = () => {
        if (profesional?.coordenadas?.coordinates) {
            const [lon, lat] = profesional.coordenadas.coordinates;
            window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`, '_blank');
        }
    };

    const renderStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <Star key={i} size={14} className={`${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
        ));
    };

    // Componente de horarios
    const RenderHorariosCard = () => (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8 lg:mb-0 sticky top-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Clock size={20} className="text-blue-500"/> Horarios de Atención
            </h3>
            <div className="space-y-4">
                {profesional.horarios && profesional.horarios.length > 0 ? (
                    profesional.horarios.map((h) => (
                        <div key={h.dia} className="flex flex-col border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                            <div className="flex justify-between items-center mb-1">
                                <span className={`font-medium ${h.estado === 'Abierto' ? 'text-gray-800' : 'text-gray-400'}`}>
                                    {DIAS_SEMANA[h.dia]}
                                </span>
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full 
                                    ${h.estado === 'Abierto' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                    {h.estado}
                                </span>
                            </div>
                            {h.estado === 'Abierto' ? (
                                <div className="text-sm text-gray-600 pl-2 border-l-2 border-green-200 mt-1">
                                    {h.intervalos.length > 0 ? h.intervalos.map((int, idx) => (
                                        <span key={idx} className="block">{int.apertura} - {int.cierre}</span>
                                    )) : <span className="italic text-gray-400 text-xs">Horario no especificado</span>}
                                </div>
                            ) : null}
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500 text-center py-4 bg-gray-50 rounded-lg text-sm border border-dashed border-gray-200">
                        <Calendar size={24} className="mx-auto mb-2 text-gray-300"/> Sin horarios configurados
                    </p>
                )}
            </div>
        </div>
    );

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50">Cargando...</div>;
    if (error || !profesional) return <div className="min-h-screen flex items-center justify-center p-6">{error}</div>;

    const { usuarioId } = profesional;

    // Coordenadas para el mapa (si existen)
    const mapPosition = profesional.coordenadas?.coordinates 
        ? [profesional.coordenadas.coordinates[1], profesional.coordenadas.coordinates[0]]
        : null;

    return (
        <div className="bg-gray-50 min-h-screen pb-20">
            <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <button onClick={() => navigate(-1)} className="mb-6 flex items-center text-sm text-gray-500 hover:text-blue-600 transition">
                        <ArrowLeft size={16} className="mr-1"/> Volver al listado
                    </button>
                    <div className="flex flex-col md:flex-row gap-6 md:items-start">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden border-4 border-white shadow-lg bg-gray-100">
                                {usuarioId.foto ? <img src={usuarioId.foto} alt="Perfil" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400"><User size={48} /></div>}
                            </div>
                        </div>
                        
                        {/* Información principal */}
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 border border-blue-200"><Briefcase size={14} /> {profesional.rubro}</span>
                                <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                                    <Star size={16} className="text-yellow-400 fill-current" />
                                    <span className="font-bold text-gray-800">{profesional.valoracionPromedio.toFixed(1)}</span>
                                    <span className="text-gray-500 text-sm">({profesional.valoracionesTotales} reseñas)</span>
                                </div>
                            </div>
                            
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">{usuarioId.nombre} {usuarioId.apellido}</h1>
                            
                            {/* Contacto */}
                            <div className="flex flex-col gap-2 text-gray-600 mt-2">
                                {profesional.telefono && (
                                    <div className="flex items-center gap-2">
                                        <Phone size={18} className="text-green-600" /> 
                                        <span className="font-medium">{profesional.telefono}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Mail size={18} className="text-blue-500" />
                                    <span className="font-medium break-all">{usuarioId.email}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin size={18} className="text-red-500" /> 
                                    <span>{profesional.direccion || 'Ubicación no especificada'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 w-full md:w-auto mt-4 md:mt-0">
                            {profesional.telefono && <button onClick={handleWhatsApp} className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold shadow-md transition w-full md:w-64"><MessageCircle size={20} /> Contactar por WhatsApp</button>}
                            {(!user || user.estado === 'activo') && (
                                <button onClick={handleSolicitarServicio} className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-md transition w-full md:w-64">
                                    <FileText size={20} /> Solicitar Servicio
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Información principal del profesional */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    
                    <div className="w-full lg:w-2/3 flex flex-col gap-8">
                        
                        {/* informacion de los servicios que ofrece */}
                        <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
                            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Briefcase size={20} className="text-blue-500"/> Información y Servicios que Ofrece
                            </h3>
                            <div className="prose prose-blue max-w-none text-gray-600 whitespace-pre-wrap leading-relaxed">
                                {profesional.descripcion}
                            </div>
                        </section>

                        {/* Mapa para visalizar la ubicación del local (si el profesional tiene uno definido) */}
                        {mapPosition && (
                            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                        <MapPin size={20} className="text-red-500"/> Ubicación del Local
                                    </h3>
                                    <button 
                                        onClick={handleOpenMap} 
                                        className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                                    >
                                        Abrir en Google Maps <ExternalLink size={14}/>
                                    </button>
                                </div>
                                
                                <div className="h-64 w-full rounded-xl overflow-hidden border border-gray-200 z-0 relative">
                                    <MapContainer 
                                        center={mapPosition} 
                                        zoom={15} 
                                        style={{ height: '100%', width: '100%' }}
                                        scrollWheelZoom={false}
                                    >
                                        <TileLayer
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        />
                                        <Marker position={mapPosition}>
                                            <Popup>
                                                <div className="text-center">
                                                    <strong className="block mb-1">{profesional.rubro}</strong>
                                                    {usuarioId.nombre} {usuarioId.apellido}
                                                </div>
                                            </Popup>
                                        </Marker>
                                    </MapContainer>
                                </div>
                                <p className="text-xs text-gray-500 mt-2 text-center">
                                    Dirección registrada: {profesional.direccion}
                                </p>
                            </section>
                        )}

                        {/* horarios del profesional (para la vista móvil) */}
                        <div className="lg:hidden">
                            <RenderHorariosCard />
                        </div>

                        {/* reseñas del profesional */}
                        <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                    <MessageSquare size={20} className="text-blue-500"/> Reseñas de Clientes
                                </h3>
                                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{totalComentarios} opiniones</span>
                            </div>
                            
                            {loadingComentarios && pageComentarios === 1 ? (
                                <div className="space-y-4 animate-pulse">{[1, 2].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl"></div>)}</div>
                            ) : comentarios.length > 0 ? (
                                <div className="space-y-6">
                                    {comentarios.map((comentario) => (
                                        <div key={comentario._id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">{comentario.usuarioId?.nombre?.[0] || 'U'}</div>
                                                    <span className="font-bold text-gray-800 text-sm">{comentario.usuarioId?.nombre} {comentario.usuarioId?.apellido}</span>
                                                </div>
                                                <span className="text-xs text-gray-400">{new Date(comentario.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex items-center gap-1 mb-2">{renderStars(comentario.calificacion)}</div>
                                            {comentario.comentario && <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg">"{comentario.comentario}"</p>}
                                        </div>
                                    ))}
                                    {hasMoreComentarios && (
                                        <button onClick={handleLoadMore} disabled={loadingComentarios} className="w-full py-2 text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition flex items-center justify-center gap-1">
                                            {loadingComentarios ? 'Cargando...' : <>Ver más reseñas <ChevronDown size={16}/></>}
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                    <div className="inline-block p-3 bg-white rounded-full shadow-sm mb-3"><Star size={24} className="text-gray-300" /></div>
                                    <p className="text-gray-500 text-sm font-medium">Aún no hay reseñas.</p>
                                    <p className="text-gray-400 text-xs mt-1">¡Sé el primero en contratar y opinar!</p>
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="w-full lg:w-1/3 flex flex-col gap-8">
                        {/* horarios del profesional (para la vista de computadora) */}
                        <div className="hidden lg:block">
                            <RenderHorariosCard />
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default VisualizarProfesional;