import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Swal from 'sweetalert2';
import serviciosService from '../../utils/Services/servicios.service';
import { crearServicioSchema } from '../../schemas/servicios.schema.js'; 

import { 
    MapPin, FileText, Send, User, Crosshair, 
    Briefcase, Home, Trash2, CheckCircle, AlertTriangle, Clock, Sun, CalendarDays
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
    iconAnchor: [12, 41],
    popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = DefaultIcon;

const LocationMarker = ({ position, onLocationSelect }) => {
    const map = useMapEvents({
        click(e) {
            onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });

    useEffect(() => {
        if (position) map.flyTo(position, map.getZoom());
    }, [position, map]);

    return position ? <Marker position={position} /> : null;
};

const CrearServicio = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [geoError, setGeoError] = useState(null);
    
    const [fechaSeleccionada, setFechaSeleccionada] = useState('');
    const [hora12, setHora12] = useState('');     // 1 a 12
    const [minutos, setMinutos] = useState('00'); // 00 a 59
    const [periodo, setPeriodo] = useState('AM'); // AM o PM

    const [mapPosition, setMapPosition] = useState(null);
    const defaultCenter = { lat: -27.3306, lng: -55.8667 }; 

    const profesionalSeleccionado = location.state?.profesional;

    const { 
        register, 
        handleSubmit, 
        setValue, 
        watch,
        resetField,
        trigger,
        formState: { errors } 
    } = useForm({
        resolver: zodResolver(crearServicioSchema),
        defaultValues: {
            profesionalId: profesionalSeleccionado?._id || '',
            descripcion: '',
            clienteDireccion: '',
            esDomicilio: false,
            coordenadas: null,
            fechaHoraServicio: ''
        }
    });

    useEffect(() => {
        register("esDomicilio");
    }, [register]);

    const esDomicilio = watch('esDomicilio'); 
    const coordenadasWatch = watch('coordenadas');

    useEffect(() => {
        if (!profesionalSeleccionado) {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Selecciona un profesional.' })
                .then(() => navigate('/buscar-profesionales'));
        } else {
            setValue('profesionalId', profesionalSeleccionado._id);
        }
    }, [profesionalSeleccionado, navigate, setValue]);

    useEffect(() => {
        if (fechaSeleccionada && hora12 && minutos) {
            let hora24 = parseInt(hora12, 10);

            if (periodo === 'PM' && hora24 !== 12) {
                hora24 += 12;
            } else if (periodo === 'AM' && hora24 === 12) {
                hora24 = 0;
            }

            const horaString = `${hora24.toString().padStart(2, '0')}:${minutos}`;
            
            const fechaCompleta = new Date(`${fechaSeleccionada}T${horaString}:00`);
            
            setValue('fechaHoraServicio', fechaCompleta, { shouldValidate: true });
        }
    }, [fechaSeleccionada, hora12, minutos, periodo, setValue]);

    useEffect(() => {
        if (!esDomicilio) {
            resetField('clienteDireccion');
            resetField('coordenadas');
            setMapPosition(null);
            setGeoError(null);
        }
    }, [esDomicilio, resetField]);

    const handleLocationSelect = useCallback((coords) => {
        setMapPosition(coords);
        const geoData = { 
            type: 'Point', 
            coordinates: [coords.lng, coords.lat] 
        };
        setValue('coordenadas', geoData, { shouldValidate: true });
        setGeoError(null);
    }, [setValue]);

    const handleGetLocation = () => {
        if (!navigator.geolocation) return Swal.fire('Error', 'Sin GPS', 'error');
        
        const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
        Toast.fire({ icon: 'info', title: 'Obteniendo ubicación...' });

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                handleLocationSelect({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                Toast.fire({ icon: 'success', title: 'Ubicación capturada' });
            },
            (err) => {
                console.error(err);
                setGeoError('No se pudo obtener la ubicación.');
            }
        );
    };

    const handleRemoveLocation = () => {
        setValue('coordenadas', null, { shouldValidate: true });
        setMapPosition(null);
    };

    const getTodayString = () => new Date().toLocaleDateString('en-CA');
    const getTomorrowString = () => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d.toLocaleDateString('en-CA');
    };

    const setFechaRapida = (tipo) => {
        if (tipo === 'hoy') {
            setFechaSeleccionada(getTodayString());
        } else if (tipo === 'manana') {
            setFechaSeleccionada(getTomorrowString());
        }
        
        const now = new Date();
        now.setHours(now.getHours() + 2);
        
        let h = now.getHours();
        const m = '00'; 
        const p = h >= 12 ? 'PM' : 'AM';

        h = h % 12;
        h = h ? h : 12;

        setHora12(h.toString());
        setMinutos(m);
        setPeriodo(p);
    };

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            const payload = {
                profesionalId: data.profesionalId,
                descripcion: data.descripcion,
                fechaHoraServicio: data.fechaHoraServicio,
                clienteDireccion: data.esDomicilio ? data.clienteDireccion : undefined,
                coordenadas: (data.esDomicilio && data.coordenadas) ? data.coordenadas : undefined
            };

            await serviciosService.crearServicio(payload);

            await Swal.fire({
                title: '¡Solicitud Enviada!',
                text: 'El profesional ha sido notificado.',
                icon: 'success',
                confirmButtonText: 'Ver mis solicitudes',
                confirmButtonColor: '#2563EB'
            });
            navigate('/solicitudes-realizadas');

        } catch (error) {
            console.error(error);
            setLoading(false); 

            const msg = error.response?.data?.message || 'Error al crear la solicitud';
            if (error.response?.data?.errors) {
                const detalles = Array.isArray(error.response.data.errors) 
                    ? error.response.data.errors.join('\n') 
                    : JSON.stringify(error.response.data.errors);
                Swal.fire('Validación', detalles, 'warning');
            } else {
                Swal.fire('Error', msg, 'error');
            }
        }
    };

    if (!profesionalSeleccionado) return null; 

    const horasOptions = Array.from({ length: 12 }, (_, i) => i + 1);
    const minutosOptions = ['00', '15', '30', '45']; 

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-24">
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 flex flex-col md:flex-row items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-100 shadow-sm">
                    {profesionalSeleccionado.usuarioId?.foto ? (
                        <img src={profesionalSeleccionado.usuarioId.foto} className="w-full h-full object-cover" alt="Pro" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400"><User size={30}/></div>
                    )}
                </div>
                <div className="text-center md:text-left flex-1">
                    <p className="text-sm text-gray-500 font-medium">Solicitud para:</p>
                    <h2 className="text-xl font-bold text-gray-800">{profesionalSeleccionado.usuarioId.nombre} {profesionalSeleccionado.usuarioId.apellido}</h2>
                    <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-sm font-medium mt-1">
                        <Briefcase size={14}/> {profesionalSeleccionado.rubro}
                    </span>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden h-fit">
                        <div className="bg-blue-600 p-4 text-white">
                            <h1 className="font-bold flex items-center gap-2 text-lg"><FileText size={20}/> Datos del Servicio</h1>
                        </div>
                        <div className="p-6 space-y-6">
                            
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                    <Clock size={18} className="text-blue-500"/> ¿Cuándo lo necesitas?
                                </label>
                                
                                <div className="flex gap-3 mb-4">
                                    <button 
                                        type="button" 
                                        onClick={() => setFechaRapida('hoy')} 
                                        className={`flex-1 py-3 px-3 rounded-lg text-sm font-bold border transition-all flex items-center justify-center gap-2
                                            ${fechaSeleccionada === getTodayString() 
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-200' 
                                                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                            }`}
                                    >
                                        <Sun size={18} /> Hoy
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setFechaRapida('manana')} 
                                        className={`flex-1 py-3 px-3 rounded-lg text-sm font-bold border transition-all flex items-center justify-center gap-2
                                            ${fechaSeleccionada === getTomorrowString() 
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-200' 
                                                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                            }`}
                                    >
                                        <CalendarDays size={18} /> Mañana
                                    </button>
                                </div>

                                <div className="relative flex items-center py-2 mb-3">
                                    <div className="flex-grow border-t border-gray-200"></div>
                                    <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase font-semibold">Selecciona fecha y hora</span>
                                    <div className="flex-grow border-t border-gray-200"></div>
                                </div>

                                <div className="space-y-3">
                                    <div className="relative">
                                        <input 
                                            type="date" 
                                            value={fechaSeleccionada} 
                                            onChange={(e) => setFechaSeleccionada(e.target.value)} 
                                            className="w-full pl-3 pr-3 py-2.5 border border-gray-300 rounded-lg outline-none text-sm focus:ring-2 focus:ring-blue-500 transition"
                                        />
                                    </div>

                                    <div className="flex gap-2">
                                        {/* selector de hora (1-12) */}
                                        <div className="flex-1">
                                            <select
                                                value={hora12}
                                                onChange={(e) => setHora12(e.target.value)}
                                                className="w-full p-2.5 border border-gray-300 rounded-lg outline-none text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                                            >
                                                <option value="" disabled>Hora</option>
                                                {horasOptions.map(h => (
                                                    <option key={h} value={h}>{h}</option>
                                                ))}
                                            </select>
                                        </div>
                                        
                                        {/* selector de minutos */}
                                        <div className="w-1/4">
                                            <select
                                                value={minutos}
                                                onChange={(e) => setMinutos(e.target.value)}
                                                className="w-full p-2.5 border border-gray-300 rounded-lg outline-none text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                                            >
                                                {minutosOptions.map(m => (
                                                    <option key={m} value={m}>{m}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* selector AM/PM */}
                                        <div className="w-1/4">
                                            <select
                                                value={periodo}
                                                onChange={(e) => setPeriodo(e.target.value)}
                                                className="w-full p-2.5 border border-gray-300 rounded-lg outline-none text-sm font-bold focus:ring-2 focus:ring-blue-500 bg-gray-50"
                                            >
                                                <option value="AM">AM</option>
                                                <option value="PM">PM</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                {errors.fechaHoraServicio && <p className="text-red-500 text-xs mt-2 font-medium bg-red-50 p-2 rounded border border-red-100">{errors.fechaHoraServicio.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción <span className="text-red-500">*</span></label>
                                <textarea 
                                    rows="5" 
                                    placeholder="Detalla tu problema lo mejor posible..." 
                                    {...register('descripcion')} 
                                    className={`w-full p-3 border rounded-lg outline-none resize-none transition ${errors.descripcion ? 'border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`}
                                ></textarea>
                                {errors.descripcion?.message && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {String(errors.descripcion.message)}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Home size={20} className="text-blue-500"/> ¿Dónde será el servicio?</h3>
                            <div className="flex flex-col gap-3">
                                <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${!esDomicilio ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-gray-200 hover:bg-gray-50'}`}>
                                    <input 
                                        type="radio" 
                                        name="tipo_servicio"
                                        checked={!esDomicilio}
                                        onChange={() => { 
                                            setValue('esDomicilio', false, { shouldValidate: true }); 
                                            trigger('esDomicilio');
                                        }}
                                        className="w-4 h-4 text-blue-600"
                                    />
                                    <div><p className="font-semibold text-gray-800 text-sm">Ir al Local</p></div>
                                </label>
                                <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${esDomicilio ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-gray-200 hover:bg-gray-50'}`}>
                                    <input 
                                        type="radio" 
                                        name="tipo_servicio"
                                        checked={esDomicilio}
                                        onChange={() => { 
                                            setValue('esDomicilio', true, { shouldValidate: true }); 
                                            trigger('esDomicilio');
                                        }}
                                        className="w-4 h-4 text-blue-600"
                                    />
                                    <div><p className="font-semibold text-gray-800 text-sm">Servicio a Domicilio</p></div>
                                </label>
                            </div>
                        </div>

                        {esDomicilio && (
                            <div className={`bg-white rounded-xl shadow-lg border overflow-hidden flex flex-col animate-fade-in-down ${errors.coordenadas ? 'border-red-300 ring-2 ring-red-100' : 'border-gray-100'}`}>
                                <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between items-center">
                                    <h3 className={`font-bold flex items-center gap-2 text-sm ${errors.coordenadas ? 'text-red-600' : 'text-gray-700'}`}>
                                        <MapPin size={16} className={errors.coordenadas ? "text-red-500" : "text-red-500"}/> 
                                        {errors.coordenadas ? 'Atención' : 'Ubicación del Trabajo'}
                                    </h3>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={handleGetLocation} className="text-xs bg-white border border-gray-300 text-gray-700 px-2 py-1 rounded hover:bg-gray-100 flex items-center gap-1"><Crosshair size={12}/> GPS</button>
                                        {coordenadasWatch && <button type="button" onClick={handleRemoveLocation} className="text-xs bg-white border border-red-200 text-red-600 px-2 py-1 rounded hover:bg-red-50 flex items-center gap-1"><Trash2 size={12}/></button>}
                                    </div>
                                </div>
                                <div className="p-4 border-b border-gray-100">
                                    <label className="block text-xs font-bold text-gray-500 mb-1">
                                        DIRECCIÓN <span className="text-red-500">*</span>
                                    </label>
                                    <input 
                                        type="text" 
                                        placeholder="Ej: Barrio San Pedro..." 
                                        {...register('clienteDireccion')} 
                                        className={`w-full pl-3 pr-3 py-2 border rounded-lg outline-none text-sm ${errors.clienteDireccion ? 'border-red-500' : 'border-gray-300'}`}
                                    />
                                    
                                    {errors.clienteDireccion?.message && (
                                        <p className="text-red-500 text-xs mt-1 font-medium">
                                            {String(errors.clienteDireccion.message)}
                                        </p>
                                    )}
                                </div>
                                <div className="h-[250px] w-full relative z-0">
                                    <MapContainer center={defaultCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                        <LocationMarker position={mapPosition} onLocationSelect={handleLocationSelect} />
                                    </MapContainer>
                                </div>
                                
                                {errors.coordenadas && (
                                    <div className="px-4 py-2 bg-red-50 text-red-600 text-xs font-bold border-t border-red-100 flex items-center gap-1 animate-pulse">
                                        <AlertTriangle size={12}/> {errors.coordenadas.message}
                                    </div>
                                )}
                                
                                {geoError && (
                                    <div className="px-4 py-2 bg-red-50 text-red-600 text-xs font-bold border-t border-red-100 flex items-center gap-1">
                                        <AlertTriangle size={12}/> {geoError}
                                    </div>
                                )}
                                
                                {coordenadasWatch && !errors.coordenadas && <div className="bg-green-50 p-2 text-xs text-green-700 flex items-center gap-1 justify-center border-t border-green-100"><CheckCircle size={12}/> Ubicación marcada</div>}
                            </div>
                        )}

                        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-lg shadow-md transition flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                            {loading ? 'Procesando...' : <><Send size={18}/> Confirmar Solicitud</>}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CrearServicio;