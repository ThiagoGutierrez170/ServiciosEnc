import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { auditService } from '../../utils/Services/audit.service.js';
import Swal from 'sweetalert2';
import { 
    User, Mail, Phone, Calendar, Shield, 
    AlertTriangle, FileText, ArrowLeft, 
    Lock, Unlock, Clock, Ban
} from 'lucide-react';

const DetalleUsuario = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [usuario, setUsuario] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUsuario = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await auditService.getUserData(id);
            setUsuario(data.data);
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudo cargar el usuario', 'error');
            navigate('/admin'); 
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        fetchUsuario();
    }, [fetchUsuario]);

    const handleCambiarEstado = async (nuevoEstado) => {
        let motivo = '';
        let duracionDias = 0;

        // bloquear temporalmente
        if (nuevoEstado === 'bloqueado_temporal') {
            const { value: formValues } = await Swal.fire({
                title: 'Bloqueo Temporal',
                html: `
                    <div class="text-left space-y-3 px-2">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Días de bloqueo</label>
                            <input id="swal-dias" type="number" min="1" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none" placeholder="Ej: 7">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
                            <textarea id="swal-motivo" class="w-full border border-gray-300 rounded-lg px-3 py-2 h-24 resize-none focus:ring-2 focus:ring-orange-500 focus:outline-none" placeholder="Explica la razón de la sanción..."></textarea>
                        </div>
                    </div>
                `,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#f97316',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Aplicar Bloqueo',
                cancelButtonText: 'Cancelar',
                focusConfirm: false,
                preConfirm: () => {
                    const dias = document.getElementById('swal-dias').value;
                    const motivoInput = document.getElementById('swal-motivo').value;
                    if (!dias || !motivoInput) {
                        Swal.showValidationMessage('Por favor completa ambos campos');
                    }
                    return [dias, motivoInput];
                }
            });

            if (!formValues) return;
            duracionDias = parseInt(formValues[0]);
            motivo = formValues[1];
        } 
        
        // bloquear permanentemente
        else if (nuevoEstado === 'bloqueado_permanente') {
            const { value: text } = await Swal.fire({
                title: 'Bloqueo Permanente',
                html: `
                    <div class="text-left px-2">
                        <label class="block text-sm font-medium text-gray-700 mb-1">Motivo de la sanción definitiva</label>
                        <textarea id="swal-motivo-perm" class="w-full border border-gray-300 rounded-lg px-3 py-2 h-32 resize-none focus:ring-2 focus:ring-red-500 focus:outline-none" placeholder="Detalla la razón grave..."></textarea>
                    </div>
                `,
                icon: 'warning', 
                showCancelButton: true,
                confirmButtonColor: '#dc2626',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Bloquear Permanentemente',
                cancelButtonText: 'Cancelar',
                preConfirm: () => {
                    const motivoInput = document.getElementById('swal-motivo-perm').value;
                    if (!motivoInput) {
                        Swal.showValidationMessage('El motivo es obligatorio');
                    }
                    return motivoInput;
                }
            });

            if (!text) return;
            motivo = text;
        } 
        
        // desbloquear usuario
        else if (nuevoEstado === 'activo') {
            const result = await Swal.fire({
                title: '¿Desbloquear Usuario?',
                text: "El usuario recuperará el acceso inmediato a la plataforma.",
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#10B981',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Sí, desbloquear',
                cancelButtonText: 'Cancelar'
            });
            if (!result.isConfirmed) return;
        }

        try {
            Swal.fire({
                title: 'Procesando...',
                text: 'Actualizando estado del usuario',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading()
            });

            await auditService.blockUnblockUser(id, {
                estado: nuevoEstado,
                motivo,
                duracionDias
            });
            
            await Swal.fire({
                icon: 'success',
                title: 'Actualizado',
                text: 'El estado del usuario ha sido modificado correctamente.',
                timer: 1500,
                showConfirmButton: false
            });
            
            fetchUsuario();

        } catch (error) {
            console.error(error);
            Swal.fire('Error', error.response?.data?.message || 'Error al actualizar estado', 'error');
        }
    };

    if (loading) {
        return <div className="p-10 text-center text-gray-500">Cargando perfil...</div>;
    }

    if (!usuario) return null;

    const getStatusColor = (status) => {
        switch(status) {
            case 'activo': return 'bg-green-100 text-green-700 border-green-200';
            case 'bloqueado_temporal': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'bloqueado_permanente': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6 pb-20">
            
            <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-blue-600 transition mb-2">
                <ArrowLeft size={18} className="mr-1"/> Volver
            </button>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden flex-shrink-0 border-2 border-white shadow-sm">
                        {usuario.foto ? (
                            <img src={usuario.foto} alt="Perfil" className="w-full h-full object-cover" />
                        ) : (
                            <User className="w-full h-full p-4 text-gray-400" />
                        )}
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">{usuario.nombre} {usuario.apellido}</h1>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(usuario.estado)} uppercase`}>
                                {usuario.estado.replace('_', ' ')}
                            </span>
                            <span className="text-gray-400 text-sm">| Rol: <span className="font-medium text-gray-600 capitalize">{usuario.rol}</span></span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1 font-mono">ID: {usuario._id}</p>
                    </div>
                </div>

                {/* Botones de acción (bloqueos o desbloqueo) */}
                <div className="flex flex-wrap gap-2">
                    {usuario.estado !== 'activo' && (
                        <button 
                            onClick={() => handleCambiarEstado('activo')}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-sm"
                        >
                            <Unlock size={18} /> Desbloquear
                        </button>
                    )}
                    
                    {usuario.estado !== 'bloqueado_temporal' && usuario.estado !== 'bloqueado_permanente' && (
                        <button 
                            onClick={() => handleCambiarEstado('bloqueado_temporal')}
                            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition shadow-sm"
                        >
                            <Clock size={18} /> Bloqueo Temporal
                        </button>
                    )}

                    {usuario.estado !== 'bloqueado_permanente' && (
                        <button 
                            onClick={() => handleCambiarEstado('bloqueado_permanente')}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow-sm"
                        >
                            <Ban size={18} /> Bloqueo Permanente
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* detalles personales */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <User size={20} className="text-blue-500"/> Datos Personales
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm">
                                <Mail size={16} className="text-gray-400"/>
                                <div>
                                    <p className="text-gray-500 text-xs">Email</p>
                                    <p className="font-medium text-gray-800">{usuario.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <Phone size={16} className="text-gray-400"/>
                                <div>
                                    <p className="text-gray-500 text-xs">Teléfono</p>
                                    <p className="font-medium text-gray-800">{usuario.telefono || 'No registrado'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <Calendar size={16} className="text-gray-400"/>
                                <div>
                                    <p className="text-gray-500 text-xs">Fecha Nacimiento</p>
                                    <p className="font-medium text-gray-800">
                                        {usuario.fechaNacimiento ? new Date(usuario.fechaNacimiento).toLocaleDateString() : 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Shield size={20} className="text-purple-500"/> Seguridad
                        </h3>
                        <ul className="space-y-2 text-sm">
                            <li className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-600">Verificado:</span>
                                <span className={usuario.verificado ? "text-green-600 font-bold" : "text-gray-400"}>
                                    {usuario.verificado ? "Sí" : "No"}
                                </span>
                            </li>
                            <li className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-600">Fecha de Creación:</span>
                                <span className="text-gray-800">{new Date(usuario.createdAt).toLocaleDateString()}</span>
                            </li>
                            {usuario.fechaDesbloqueo && (
                                <li className="flex justify-between pt-2 bg-red-50 p-2 rounded">
                                    <span className="text-red-600 font-medium">Bloqueado Hasta:</span>
                                    <span className="text-red-800 font-bold">
                                        {new Date(usuario.fechaDesbloqueo).toLocaleString()}
                                    </span>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* historial (banderas y apelaciones) */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* banderas */}
                    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <AlertTriangle size={20} className="text-yellow-500"/> Banderas / Advertencias
                        </h3>
                        {usuario.banderas && usuario.banderas.length > 0 ? (
                            <div className="space-y-3">
                                {usuario.banderas.map((flag, index) => (
                                    <div key={flag._id || index} className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg flex justify-between items-start">
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">{flag.motivo}</p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {new Date(flag.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${flag.estado === 'activa' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-600'}`}>
                                            {flag.estado}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-400 text-sm italic">El usuario no tiene banderas registradas.</p>
                        )}
                    </div>

                    {/* apelaciones */}
                    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FileText size={20} className="text-blue-500"/> Historial de Apelaciones
                        </h3>
                        {usuario.apelaciones && usuario.apelaciones.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                                        <tr>
                                            <th className="px-4 py-2">Fecha</th>
                                            <th className="px-4 py-2">Motivo</th>
                                            <th className="px-4 py-2 text-right">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {usuario.apelaciones.map((ap) => (
                                            <tr key={ap._id}>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                                                    {new Date(ap.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="max-w-2xl text-sm text-gray-700 whitespace-normal break-words" title={ap.motivo}>
                                                    {ap.motivo}
                                                </td>
                                                <td className="px-3 py-4 text-right">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase
                                                        ${ap.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' : 
                                                          ap.estado === 'aceptada' ? 'bg-green-100 text-green-800' : 
                                                          'bg-red-100 text-red-800'}`}>
                                                        {ap.estado}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-gray-400 text-sm italic">No hay historial de apelaciones.</p>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default DetalleUsuario;