import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Swal from 'sweetalert2';
import { profesionalesService } from '../../utils/Services/profesionales.service';
import { crearProfesionalSchema } from '../../schemas/profesional.schema.js'; 

import { 
    Briefcase, 
    MapPin, 
    Phone, 
    FileText, 
    Save, 
    Crosshair,
    CheckCircle,
    AlertTriangle,
    Trash2
} from 'lucide-react';

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const RUBROS = ['Electricista', 'Mecánico', 'Plomero', 'Carpintero', 'Pintor', 'Albañil', 'Jardinero'];

const LocationMarker = ({ position, setPosition, setValue }) => {
    const map = useMapEvents({
        click(e) {
            const newPos = { lat: e.latlng.lat, lng: e.latlng.lng };
            setPosition(newPos);
            const geoData = { type: 'Point', coordinates: [newPos.lng, newPos.lat] };
            setValue('coordenadas', geoData, { shouldValidate: true });
        },
    });

    useEffect(() => {
        if (position) {
            map.flyTo(position, map.getZoom());
        }
    }, [position, map]);

    return position === null ? null : (
        <Marker position={position} draggable={true} eventHandlers={{
            dragend: (e) => {
                const marker = e.target;
                const newPos = marker.getLatLng();
                setPosition(newPos);
                const geoData = { type: 'Point', coordinates: [newPos.lng, newPos.lat] };
                setValue('coordenadas', geoData, { shouldValidate: true });
            }
        }}/>
    );
};

const CrearPerfilProfesional = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [geoError, setGeoError] = useState(null);
    const [mapPosition, setMapPosition] = useState(null);
    // coordenadas para centrar el mapa inicialmente
    const defaultCenter = { lat: -27.3306, lng: -55.8667 };

    const { 
        register, 
        handleSubmit, 
        setValue, 
        watch,
        formState: { errors } 
    } = useForm({
        resolver: zodResolver(crearProfesionalSchema),
        defaultValues: {
            rubro: '',
            telefono: '',
            direccion: '',
            descripcion: '',
            coordenadas: undefined 
        }
    });

    const coordenadasWatch = watch('coordenadas');

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            Swal.fire('Error', 'La geolocalización no es soportada por tu navegador', 'error');
            return;
        }

        const Toast = Swal.mixin({
            toast: true, position: 'top-end', showConfirmButton: false, timer: 3000
        });
        Toast.fire({ icon: 'info', title: 'Obteniendo ubicación...' });

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                setMapPosition({ lat, lng });
                const geoData = {
                    type: 'Point',
                    coordinates: [lng, lat]
                };
                
                setValue('coordenadas', geoData, { shouldValidate: true });
                setGeoError(null);
                Toast.fire({ icon: 'success', title: 'Ubicación obtenida' });
            },
            (error) => {
                console.error(error);
                let msg = 'No se pudo obtener la ubicación.';
                if (error.code === 1) msg = 'Permiso de ubicación denegado.';
                setGeoError(msg);
                Swal.fire('Error', msg, 'error');
            }
        );
    };

    const handleRemoveLocation = () => {
        setValue('coordenadas', null, { shouldValidate: true });
        setMapPosition(null);
        setGeoError(null);
    };

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await profesionalesService.crearProfesional(data);

            await Swal.fire({
                title: '¡Perfil Creado!',
                text: 'Tu perfil profesional está activo. Ahora puedes configurar tus horarios.',
                icon: 'success',
                confirmButtonColor: '#10B981'
            });

            navigate('/perfil-profesional'); 
            window.location.reload(); 

        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Error al crear el perfil';
            
            if (error.response?.data?.errors) {
                 const detalles = Array.isArray(error.response.data.errors) 
                    ? error.response.data.errors.join('\n') 
                    : JSON.stringify(error.response.data.errors);
                 Swal.fire('Error de Validación', detalles, 'error');
            } else {
                Swal.fire('Error', msg, 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto p-6 pb-20">
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                
                <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Briefcase /> Crear Perfil Profesional
                    </h1>
                    <p className="text-blue-100 mt-2 text-sm">
                        Completa tus datos para comenzar a ofrecer servicios.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
                    
                    {/* Rubro y teléfono */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Rubro / Especialidad <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <select
                                    {...register('rubro')}
                                    className={`w-full pl-3 pr-10 py-2.5 border rounded-lg focus:ring-2 outline-none appearance-none bg-white transition
                                        ${errors.rubro ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-500'}`}
                                >
                                    <option value="" disabled>Selecciona una opción</option>
                                    {RUBROS.map(r => (
                                        <option key={r} value={r}>{r}</option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                                    <Briefcase size={16} />
                                </div>
                            </div>
                            {errors.rubro && <p className="text-red-500 text-xs mt-1">{errors.rubro.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Teléfono de Contacto <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Ej: 09XXXXXXXX"
                                    {...register('telefono')}
                                    className={`w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 outline-none transition
                                        ${errors.telefono ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-500'}`}
                                />
                                <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                            </div>
                            {errors.telefono && <p className="text-red-500 text-xs mt-1">{errors.telefono.message}</p>}
                        </div>
                    </div>

                    {/* Dirección y ubicación */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Dirección del Servicio <span className="text-red-500">*</span>
                        </label>
                        
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Dirección o barrio de referencia"
                                {...register('direccion')}
                                className={`w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 outline-none transition
                                    ${errors.direccion ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-500'}`}
                            />
                            <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                        </div>
                        {errors.direccion && <p className="text-red-500 text-xs mt-1">{errors.direccion.message}</p>}
                    </div>

                    {/* Mapa */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Ubicación en Mapa <span className="text-gray-400 font-normal ml-1">(Opcional)</span>
                                </label>
                                <p className="text-xs text-gray-500">Haz clic en el mapa para marcar tu local</p>
                            </div>
                            
                            <div className="flex gap-2">
                                {coordenadasWatch && coordenadasWatch.coordinates && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveLocation}
                                        className="px-3 py-1.5 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 flex items-center gap-2 text-xs transition"
                                    >
                                        <Trash2 size={14} /> Borrar
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={handleGetLocation}
                                    className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 flex items-center gap-2 text-xs transition"
                                >
                                    <Crosshair size={14} /> Usar GPS
                                </button>
                            </div>
                        </div>

                        {/* Contenedor del mapa */}
                        <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-300 relative z-0">
                            <MapContainer 
                                center={defaultCenter} 
                                zoom={13} 
                                style={{ height: '100%', width: '100%' }}
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <LocationMarker 
                                    position={mapPosition} 
                                    setPosition={setMapPosition} 
                                    setValue={setValue} 
                                />
                            </MapContainer>
                        </div>

                        {coordenadasWatch && coordenadasWatch.coordinates && (
                            <p className="text-xs text-green-600 mt-2 font-mono flex items-center gap-1">
                                <CheckCircle size={12}/>
                                Ubicación guardada: {coordenadasWatch.coordinates[1].toFixed(5)}, {coordenadasWatch.coordinates[0].toFixed(5)}
                            </p>
                        )}

                        {errors.coordenadas && (
                            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-2 rounded text-sm mt-2 border border-red-100">
                                <AlertTriangle size={16} />
                                <p>{errors.coordenadas.message || "Error en la ubicación seleccionada"}</p>
                            </div>
                        )}
                        {geoError && <p className="text-red-500 text-xs mt-1">{geoError}</p>}
                    </div>

                    {/* Descripción */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Descripción del Servicio <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <textarea
                                rows="4"
                                placeholder="Describe tu experiencia, trabajos, herramientas... (Mín. 50 caracteres)"
                                {...register('descripcion')}
                                className={`w-full p-3 border rounded-lg focus:ring-2 outline-none resize-none transition
                                    ${errors.descripcion ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-500'}`}
                            ></textarea>
                            <FileText className="absolute right-3 top-3 text-gray-300" size={18} />
                        </div>
                        <div className="flex justify-between mt-1">
                            {errors.descripcion ? (
                                <p className="text-red-500 text-xs">{errors.descripcion.message}</p>
                            ) : (
                                <p className="text-xs text-gray-500">Mínimo 50 caracteres.</p>
                            )}
                            <p className="text-xs text-gray-400">
                                {(watch('descripcion') || '').length}/500
                            </p>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-md transition flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creando Perfil...' : (
                                <>
                                    <Save size={20} /> Guardar y Crear Perfil
                                </>
                            )}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default CrearPerfilProfesional;