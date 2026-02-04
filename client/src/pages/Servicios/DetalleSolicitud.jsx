import { useEffect, useState, useCallback } from 'react'; 
import { useParams, useNavigate } from 'react-router-dom';
import serviciosService from '../../utils/Services/servicios.service';
import Swal from 'sweetalert2';
import { 
    Calendar, 
    Clock, 
    MapPin, 
    User, 
    ArrowLeft, 
    Briefcase, 
    Mail, 
    Phone,
    XCircle,
    CheckCircle
} from 'lucide-react';

import ReportarUsuario from './components/ReportarUsuario.jsx';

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

const DetalleSolicitud = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [servicio, setServicio] = useState(null);
    const [otroUsuario, setOtroUsuario] = useState(null);
    const [rol, setRol] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchDetalle = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await serviciosService.getDetalleServicio(id);
            setServicio(data.data.servicio);
            setOtroUsuario(data.data.detalles);
            setRol(data.data.rolEnServicio);
        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo cargar el detalle del servicio.'
            }).then(() => navigate(-1));
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        fetchDetalle();
    }, [fetchDetalle]);

    const handleCancelar = async () => {
        const { value: motivo } = await Swal.fire({
            title: 'Cancelar Servicio',
            input: 'textarea',
            inputLabel: 'Motivo de la cancelación',
            inputPlaceholder: 'Escribe la razón...',
            showCancelButton: true,
            confirmButtonText: 'Confirmar Cancelación',
            confirmButtonColor: '#EF4444',
            cancelButtonText: 'Volver',
            inputValidator: (value) => {
                if (!value || value.length < 10) return 'El motivo debe tener al menos 10 caracteres';
            }
        });

        if (motivo) {
            try {
                await serviciosService.cancelarServicio(id, { motivo });
                Swal.fire('Cancelado', 'El servicio ha sido cancelado.', 'success');
                fetchDetalle(); 
            } catch (error) {
                Swal.fire('Error', error.response?.data?.message || 'Error al cancelar', 'error');
            }
        }
    };

    const getStatusBadge = (estado) => {
        const styles = {
            pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            aceptada: 'bg-blue-100 text-blue-800 border-blue-200',
            finalizada: 'bg-green-100 text-green-800 border-green-200',
            rechazada: 'bg-red-100 text-red-800 border-red-200',
            cancelado: 'bg-gray-100 text-gray-800 border-gray-200',
        };
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${styles[estado] || styles.pendiente}`}>
                {estado}
            </span>
        );
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
    if (!servicio) return null;

    const fecha = new Date(servicio.fecha);
    const tieneCoordenadas = servicio.coordenadas && servicio.coordenadas.coordinates;
    const mapCenter = tieneCoordenadas ? [servicio.coordenadas.coordinates[1], servicio.coordenadas.coordinates[0]] : null;

    return (
        <div className="max-w-5xl mx-auto p-4 sm:p-6 pb-24">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-blue-600 transition font-medium">
                    <ArrowLeft size={20} className="mr-2"/> Volver
                </button>
                <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500">ID: {servicio._id.slice(-6)}</span>
                    {getStatusBadge(servicio.estado)}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                <div className="lg:col-span-2 space-y-6">
                    
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Briefcase size={20} className="text-blue-500"/> Detalle de la Solicitud
                        </h2>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Calendar size={20}/></div>
                                <div>
                                    <p className="text-sm text-gray-500">Fecha Programada</p>
                                    <p className="font-semibold capitalize">
                                        {fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Clock size={20}/></div>
                                <div>
                                    <p className="text-sm text-gray-500">Hora</p>
                                    <p className="font-semibold">
                                        {fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} hs
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mb-4">
                            <p className="text-sm text-gray-500 mb-2">Descripción del problema:</p>
                            <div className="bg-gray-50 p-4 rounded-xl text-gray-700 leading-relaxed border border-gray-100">
                                {servicio.descripcion}
                            </div>
                        </div>

                        {servicio.estado === 'cancelado' && (
                            <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-start gap-3">
                                <XCircle className="text-red-500 mt-0.5" size={20}/>
                                <div>
                                    <p className="font-bold text-red-800 text-sm">Servicio Cancelado</p>
                                    <p className="text-red-700 text-sm mt-1">Este servicio ha sido cancelado y no puede ser reactivado.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ubicación y mapa */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 overflow-hidden">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <MapPin size={20} className="text-red-500"/> Ubicación del Servicio
                        </h3>
                        
                        <p className="text-gray-600 mb-4 flex items-center gap-2">
                            <span className="font-medium text-gray-900">Dirección:</span> 
                            {servicio.direccion || <span className="text-gray-400 italic">No especificada (En local del profesional)</span>}
                        </p>

                        {tieneCoordenadas ? (
                            <div className="h-64 w-full rounded-xl overflow-hidden border border-gray-200 z-0 relative">
                                <MapContainer center={mapCenter} zoom={15} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                                    <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    <Marker position={mapCenter}>
                                        <Popup>Ubicación del servicio</Popup>
                                    </Marker>
                                </MapContainer>
                            </div>
                        ) : (
                            <div className="bg-gray-50 rounded-xl p-6 text-center border border-dashed border-gray-200">
                                <MapPin size={32} className="mx-auto text-gray-300 mb-2"/>
                                <p className="text-gray-500 text-sm">No se ha marcado una ubicación en el mapa.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* información del usuario */}
                <div className="space-y-6">
                    
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                            {rol === 'CLIENTE' ? 'Profesional Asignado' : 'Datos del Cliente'}
                        </h3>
                        
                        <div className="flex flex-col items-center text-center mb-6">
                            <div className="w-24 h-24 rounded-full bg-gray-100 overflow-hidden mb-3 border-4 border-white shadow-md">
                                {otroUsuario.foto ? (
                                    <img src={otroUsuario.foto} alt="User" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400"><User size={40}/></div>
                                )}
                            </div>
                            <h2 className="text-lg font-bold text-gray-800">{otroUsuario.nombre} {otroUsuario.apellido}</h2>
                            {otroUsuario.rubro && (
                                <span className="text-blue-600 text-sm font-medium bg-blue-50 px-2 py-0.5 rounded mt-1">
                                    {otroUsuario.rubro}
                                </span>
                            )}
                        </div>

                        <div className="space-y-3 pt-4 border-t border-gray-100">
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                <Mail size={16} className="text-gray-400"/>
                                <span className="truncate">{otroUsuario.email}</span>
                            </div>
                            {otroUsuario.telefono && (
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <Phone size={16} className="text-gray-400"/>
                                    <span>{otroUsuario.telefono}</span>
                                </div>
                            )}
                        </div>

                        {otroUsuario.telefono && (
                            <a 
                                href={`https://wa.me/${otroUsuario.telefono.replace(/\D/g,'')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 w-full flex items-center justify-center gap-2 bg-green-50 text-green-700 py-2.5 rounded-xl font-bold hover:bg-green-100 transition text-sm"
                            >
                                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                                </svg>
                                Contactar WhatsApp
                            </a>
                        )}
                    </div>

                    {/* Acciones */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-sm font-bold text-gray-800 mb-4">Acciones</h3>
                        
                        {servicio.estado === 'pendiente' || servicio.estado === 'aceptada' ? (
                            <button 
                                onClick={handleCancelar}
                                className="w-full flex items-center justify-center gap-2 bg-white border border-red-200 text-red-600 py-3 rounded-xl font-bold hover:bg-red-50 transition"
                            >
                                <XCircle size={18}/> Cancelar Servicio
                            </button>
                        ) : servicio.estado === 'finalizada' ? (
                            <div className="flex flex-col gap-2">
                                <div className="w-full flex items-center justify-center gap-2 bg-green-50 text-green-700 py-3 rounded-xl font-bold border border-green-100">
                                    <CheckCircle size={18}/> Servicio Finalizado
                                </div>
                            </div>
                        ) : (
                            <p className="text-center text-gray-400 text-sm italic">No hay acciones disponibles.</p>
                        )}

                        {/* boron para realizar reporte */}
                        {servicio && servicio.estado !== 'cancelado' && (
                            <div className="flex justify-center mt-6 pt-4 border-t border-gray-100">
                                <ReportarUsuario 
                                    servicioId={servicio._id} 
                                    className="w-full justify-center"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DetalleSolicitud;