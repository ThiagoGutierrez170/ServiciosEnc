import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profesionalesService } from '../../../utils/Services/profesionales.service';
import { actualizarPerfilProfesionalSchema } from '../../../schemas/profesional.schema.js';
import Swal from 'sweetalert2';
import { 
    X, Save, Briefcase, Phone, MapPin, FileText, Crosshair, AlertTriangle, Trash2 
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
            setValue('coordenadas', geoData, { shouldValidate: true, shouldDirty: true });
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
                setValue('coordenadas', geoData, { shouldValidate: true, shouldDirty: true });
            }
        }}/>
    );
};

const EditarPerfilProfesional = ({ perfil, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [geoError, setGeoError] = useState(null);
    const [mapPosition, setMapPosition] = useState(null); 
    
    // Coordenadas por defecto para centrar el mapa si no hay datos
    const defaultCenter = { lat: -27.3306, lng: -55.8667 }; 

    const { 
        register, 
        handleSubmit, 
        setValue, 
        watch,
        reset,
        formState: { errors, isDirty } 
    } = useForm({
        resolver: zodResolver(actualizarPerfilProfesionalSchema),
    });

    useEffect(() => {
        if (perfil) {
            const initialData = {
                rubro: perfil.rubro,
                telefono: perfil.telefono,
                direccion: perfil.direccion,
                descripcion: perfil.descripcion,
                coordenadas: (perfil.coordenadas && perfil.coordenadas.coordinates) 
                    ? { type: 'Point', coordinates: perfil.coordenadas.coordinates }
                    : undefined 
            };
            
            // Inicializar mapa si hay coordenadas
            if (perfil.coordenadas?.coordinates) {
                const [lng, lat] = perfil.coordenadas.coordinates;
                setMapPosition({ lat, lng });
            }

            reset(initialData);
        }
    }, [perfil, reset]);

    const coordenadasWatch = watch('coordenadas');

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            Swal.fire('Error', 'Tu navegador no soporta geolocalización', 'error');
            return;
        }

        const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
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
                
                setValue('coordenadas', geoData, { shouldValidate: true, shouldDirty: true });
                setGeoError(null);
                Toast.fire({ icon: 'success', title: 'Ubicación capturada' });
            },
            (error) => {
                console.error("Error de geolocalización:", error);
                setGeoError('No se pudo obtener la ubicación.');
            },
            { enableHighAccuracy: true, timeout: 5000 }
        );
    };

    // Eliminar ubicación
    const handleRemoveLocation = () => {
        setValue('coordenadas', null, { shouldValidate: true, shouldDirty: true });
        setMapPosition(null);
        setGeoError(null);
    };

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            if (data.coordenadas && data.coordenadas.coordinates) {
                 data.coordenadas.type = 'Point';
            }

            await profesionalesService.actualizarPerfilProfesional(data);
            
            await Swal.fire({
                title: 'Perfil Actualizado',
                text: 'Tus datos profesionales se han guardado correctamente.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
            
            onSuccess();
            onClose();

        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Error al actualizar';
            if (error.response?.data?.errors) {
                let detalles = '';
                if (Array.isArray(error.response.data.errors)) {
                    detalles = error.response.data.errors.join('\n');
                } else if (typeof error.response.data.errors === 'object') {
                    detalles = JSON.stringify(error.response.data.errors);
                } else {
                    detalles = String(error.response.data.errors);
                }
                Swal.fire('Validación', detalles, 'error');
            } else {
                Swal.fire('Error', msg, 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm">
            <div className="flex min-h-full items-center justify-center p-4">

                <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-xl animate-fade-in-up">
                    
                    <div className="sticky top-0 z-10 bg-blue-600 p-4 flex justify-between items-center text-white rounded-t-xl">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Briefcase size={20} /> Editar Perfil Profesional
                        </h2>
                        <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded-full transition">
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Rubro</label>
                                <div className="relative">
                                    <select {...register('rubro')} className="w-full pl-3 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white">
                                        {RUBROS.map(r => <option key={r} value={r}>{r}</option>)}
                                    </select>
                                    <Briefcase className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={16} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                                <div className="relative">
                                    <input type="text" {...register('telefono')} className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                    <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                                </div>
                                {errors.telefono && <p className="text-red-500 text-xs mt-1">{errors.telefono.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Dirección / Zona</label>
                            <div className="relative">
                                <input type="text" {...register('direccion')} className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                            </div>
                            {errors.direccion && <p className="text-red-500 text-xs mt-1">{errors.direccion.message}</p>}
                        </div>

                        {/* mapa y geolocalización */}
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
                                <div>
                                    <p className="text-sm font-bold text-gray-700">Ubicación del Local</p>
                                    <p className="text-xs text-gray-500">Haz clic en el mapa o usa el botón GPS</p>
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
                                        <Crosshair size={14} /> Mi Ubicación
                                    </button>
                                </div>
                            </div>

                            <div className="h-48 w-full rounded-lg overflow-hidden border border-gray-300 relative z-0">
                                <MapContainer 
                                    center={mapPosition || defaultCenter} 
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
                                    <MapPin size={12}/>
                                    Lat: {coordenadasWatch.coordinates[1].toFixed(5)}, 
                                    Lon: {coordenadasWatch.coordinates[0].toFixed(5)}
                                </p>
                            )}

                            {errors.coordenadas && (
                                <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                    <AlertTriangle size={12}/> {errors.coordenadas.message || 'Error en ubicación'}
                                </p>
                            )}
                            {geoError && <p className="text-red-500 text-xs mt-1">{geoError}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción del Servicio</label>
                            <textarea rows="5" {...register('descripcion')} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"></textarea>
                            <div className="flex justify-end mt-1">
                                <p className={`text-xs ${errors.descripcion ? 'text-red-500' : 'text-gray-400'}`}>
                                    {(watch('descripcion') || '').length}/500
                                </p>
                            </div>
                            {errors.descripcion && <p className="text-red-500 text-xs mt-1">{errors.descripcion.message}</p>}
                        </div>

                        <div className="flex gap-3 pt-2 border-t mt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={loading || !isDirty}
                                className={`flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg shadow transition flex justify-center items-center gap-2 font-bold
                                    ${loading || !isDirty ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {loading ? 'Guardando...' : (
                                    <>
                                        <Save size={18} /> Guardar Cambios
                                    </>
                                )}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditarPerfilProfesional;