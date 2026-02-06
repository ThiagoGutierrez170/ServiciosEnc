import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth'; 
import { profesionalesService } from '../../utils/Services/profesionales.service';
import Swal from 'sweetalert2';
import { 
    MapPin, 
    Phone, 
    Clock, 
    Edit, 
    Calendar, 
    Briefcase,
    Star,
    Power,
    AlertCircle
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

import EditarPerfilProfesional from './components/EditarPerfilProfesional';
import AdministrarHorario from './components/AdministrarHorario';

const DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const PerfilProfesional = () => {
    const { user: authUser } = useAuth(); 
    const [perfil, setPerfil] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeModal, setActiveModal] = useState(null);

    useEffect(() => {
        fetchPerfil();
    }, []);

    const fetchPerfil = async () => {
        try {
            const { data } = await profesionalesService.getPerfilProfesional();
            setPerfil(data.perfil);
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudo cargar la información profesional', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleEstado = async () => {
        if (!perfil) return;

        const nuevoEstado = perfil.estado === 'activo' ? 'inactivo' : 'activo';
        const accion = nuevoEstado === 'activo' ? 'activar' : 'desactivar';

        const result = await Swal.fire({
            title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} perfil?`,
            text: nuevoEstado === 'activo' 
                ? "Tu perfil será visible para todos los usuarios y podrás recibir solicitudes de servicios."
                : "Tu perfil dejará de aparecer en las búsquedas y no podras recibir solicitudes de servicios.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: nuevoEstado === 'activo' ? '#10B981' : '#EF4444',
            confirmButtonText: `Sí, ${accion}`,
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await profesionalesService.cambiarEstadoProfesional();
                setPerfil(prev => ({ ...prev, estado: nuevoEstado }));
                
                const Toast = Swal.mixin({
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
                Toast.fire({
                    icon: 'success',
                    title: `Perfil ${nuevoEstado === 'activo' ? 'activado' : 'pausado'} correctamente`
                });

            } catch (error) {
                console.error(error);
                Swal.fire('Error', error.response?.data?.message || 'No se pudo cambiar el estado', 'error');
            }
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-500">Cargando gestión profesional...</div>;
    if (!perfil) return <div className="p-10 text-center">No se encontró el perfil profesional.</div>;

    const isActive = perfil.estado === 'activo';
    const datosUsuario = perfil.usuarioId || authUser;

    return (
        <div className="max-w-6xl mx-auto p-6 space-y-6 pb-24">
            
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden relative">
                <div className={`h-32 w-full ${isActive ? 'bg-gradient-to-r from-blue-600 to-indigo-700' : 'bg-gray-400'}`}></div>
                
                <div className="px-6 pb-6">
                    <div className="flex flex-col md:flex-row gap-4 items-start md:items-end -mt-12">
                        
                        {/* Foto de perfil (traido de su usuario) */}
                        <div className="w-32 h-32 rounded-xl p-1 bg-white shadow-md z-10 flex-shrink-0 relative">
                            {datosUsuario?.foto ? (
                                <img 
                                    src={datosUsuario.foto} 
                                    alt="Perfil" 
                                    className="w-full h-full object-cover rounded-lg border border-gray-200" 
                                />
                            ) : (
                                <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                                    <Briefcase className="text-gray-400" size={40}/>
                                </div>
                            )}
                            <div className={`absolute bottom-2 right-2 w-4 h-4 rounded-full border-2 border-white ${isActive ? 'bg-green-500' : 'bg-red-500'}`} title={isActive ? 'Activo' : 'Pausado'}></div>
                        </div>

                        {/* Información del usuario */}
                        <div className="flex-1 mt-2 md:mt-0 md:mb-1">
                            <h1 className="text-3xl font-bold text-gray-900 leading-tight">
                                {datosUsuario?.nombre} {datosUsuario?.apellido}
                            </h1>
                            
                            <div className="flex flex-wrap items-center gap-3 mt-2">
                                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold border border-blue-100 flex items-center gap-1">
                                    <Briefcase size={14} />
                                    {perfil.rubro}
                                </span>

                                <div className="flex items-center gap-1.5 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                                    <Star size={16} className="text-yellow-500 fill-current" />
                                    <span className="font-bold text-gray-700">{perfil.valoracionPromedio.toFixed(1)}</span>
                                    <span className="text-gray-400 text-xs">({perfil.valoracionesTotales} reseñas)</span>
                                </div>
                            </div>
                        </div>

                        {/* Botones de acción */}
                        <div className="flex flex-wrap gap-3 mt-4 md:mt-0 w-full md:w-auto">
                            <button 
                                onClick={handleToggleEstado}
                                className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border font-medium transition shadow-sm
                                    ${isActive 
                                        ? 'bg-white border-red-200 text-red-600 hover:bg-red-50' 
                                        : 'bg-green-600 border-green-600 text-white hover:bg-green-700'
                                    }`}
                            >
                                <Power size={18} />
                                {isActive ? 'Desactivar' : 'Activar'}
                            </button>
                            
                            <button 
                                onClick={() => setActiveModal('editar')}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm font-medium"
                            >
                                <Edit size={18} /> Editar Datos
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* alerta si está inactivo */}
            {!isActive && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center gap-3 text-orange-800 animate-fade-in">
                    <AlertCircle size={24} />
                    <div>
                        <p className="font-bold">Tu perfil está pausado</p>
                        <p className="text-sm">Los usuarios no podrán encontrarte en las búsquedas ni contactarte hasta que lo actives nuevamente.</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-6">
                    
                    {/* Contacto y ubicación */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2">
                            <MapPin size={20} className="text-blue-500"/> Ubicación y Contacto
                        </h3>
                        <div className="space-y-5">
                            <div>
                                <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Teléfono Profesional</p>
                                <p className="text-gray-700 flex items-center gap-2 bg-gray-50 p-2 rounded border border-gray-100">
                                    <Phone size={16} className="text-gray-400"/>
                                    <span className="font-medium">{perfil.telefono || 'No especificado'}</span>
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Dirección / Zona</p>
                                <p className="text-gray-700 bg-gray-50 p-2 rounded border border-gray-100">
                                    {perfil.direccion || 'Sin dirección registrada'}
                                </p>
                            </div>
                            
                            {/* mapa de visualización de la ubicación del local (si existe) */}
                            {perfil.coordenadas?.coordinates ? (
                                <div className="mt-4">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-2">Ubicación en Mapa</p>
                                    <div className="h-48 w-full rounded-lg overflow-hidden border border-gray-300 relative z-0">
                                        <MapContainer 
                                            center={[perfil.coordenadas.coordinates[1], perfil.coordenadas.coordinates[0]]} 
                                            zoom={14} 
                                            style={{ height: '100%', width: '100%' }}
                                            scrollWheelZoom={false}
                                        >
                                            <TileLayer
                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />
                                            <Marker 
                                                position={[perfil.coordenadas.coordinates[1], perfil.coordenadas.coordinates[0]]} 
                                            >
                                                <Popup>Tu local</Popup>
                                            </Marker>
                                        </MapContainer>
                                    </div>
                                    <p className="text-xs text-gray-400 text-center mt-1">Así ven los clientes tu ubicación</p>
                                </div>
                            ) : (
                                <div className="mt-2 p-4 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-center">
                                    <MapPin className="mx-auto text-gray-300 mb-1" />
                                    <p className="text-sm text-gray-500">No has marcado tu ubicación en el mapa.</p>
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {/* descripción y horarios */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Descripción */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-3 border-b pb-2">Sobre mi servicio</h3>
                        <div className="text-gray-600 leading-relaxed whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-100">
                            {perfil.descripcion}
                        </div>
                    </div>

                    {/* Horarios */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center mb-6 border-b pb-2">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <Clock size={20} className="text-blue-500"/> Horarios de Atención
                            </h3>
                            <button 
                                onClick={() => setActiveModal('horarios')}
                                className="text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 flex items-center gap-1 font-medium transition"
                            >
                                <Calendar size={16} /> Gestionar
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {perfil.horarios && perfil.horarios.length > 0 ? (
                                perfil.horarios.map((h) => (
                                    <div key={h.dia} className={`p-3 rounded-lg border flex flex-col justify-between transition-colors
                                        ${h.estado === 'Abierto' 
                                            ? 'bg-white border-gray-200 hover:border-blue-300' 
                                            : 'bg-gray-50 border-gray-100 opacity-70'}`}>
                                        
                                        <div className="flex justify-between items-center mb-2">
                                            <span className={`font-bold ${h.estado === 'Abierto' ? 'text-gray-800' : 'text-gray-500'}`}>
                                                {DIAS_SEMANA[h.dia]}
                                            </span>
                                            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full 
                                                ${h.estado === 'Abierto' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'}`}>
                                                {h.estado}
                                            </span>
                                        </div>
                                        
                                        <div className="text-sm text-gray-600">
                                            {h.estado === 'Abierto' && h.intervalos.length > 0 ? (
                                                h.intervalos.map((int, idx) => (
                                                    <div key={idx} className="flex items-center gap-1 text-sm">
                                                        <Clock size={12} className="text-gray-400"/> 
                                                        <span>{int.apertura} - {int.cierre}</span>
                                                    </div>
                                                ))
                                            ) : (
                                                <span className="text-gray-400 italic text-xs">Sin atención</span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 italic col-span-2 text-center py-4">No se han configurado horarios.</p>
                            )}
                        </div>
                    </div>
                </div>

            </div>

            {/* modales */}
            {activeModal === 'editar' && (
                <EditarPerfilProfesional 
                    perfil={perfil}
                    onClose={() => setActiveModal(null)}
                    onSuccess={fetchPerfil}
                />
            )}

            {activeModal === 'horarios' && (
                <AdministrarHorario 
                    horariosActuales={perfil.horarios}
                    onClose={() => setActiveModal(null)}
                    onSuccess={fetchPerfil}
                />
            )}

        </div>
    );
};

export default PerfilProfesional;