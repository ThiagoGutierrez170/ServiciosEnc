import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usuariosService } from '../../utils/Services/usuarios.service.js';
import { authService } from '../../utils/Services/auth.service.js';
import { useAuth } from '../../context/useAuth'; 
import SubirFotoPerfil from './SubirFotoPerfil.jsx';
import Swal from 'sweetalert2';
import { 
    Flag, Calendar, User, Phone, Mail, 
    ShieldAlert, Settings, Key, Trash2, Edit, 
    ShieldCheck, CheckCircle, LogOut,
    Briefcase,
    AtSign
} from 'lucide-react';

import EditarPerfil from './EditarPerfil';
import CambiarContraseña from './CambiarContraseña';
import CrearApelacion from './CrearApelacion';

const PerfilPersonal = () => {
    const { logout } = useAuth(); 
    const navigate = useNavigate();
    const [perfil, setPerfil] = useState(null);
    const [loading, setLoading] = useState(true);
    
    const [activeModal, setActiveModal] = useState(null);

    useEffect(() => {
        cargarPerfil();
    }, []);

    const cargarPerfil = async () => {
        try {
            const { data } = await usuariosService.getPerfil();
            setPerfil(data.data);
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudo cargar el perfil', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCerrarSesion = () => {
        logout(); 
    };

    const handleEliminarCuenta = async () => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "Esta acción eliminará tu cuenta y todos tus datos permanentemente. No podrás recuperarla.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar cuenta',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await usuariosService.eliminarPerfil();
                await Swal.fire(
                    'Eliminado',
                    'Tu cuenta ha sido eliminada correctamente.',
                    'success'
                );
                logout(); 
            } catch (error) {
                Swal.fire(
                    'Error', 
                    error.response?.data?.message || 'No se pudo eliminar la cuenta.', 
                    'error'
                );
            }
        }
    };

    const handleCambiarEmail = async () => {
        const { value: newEmail } = await Swal.fire({
            title: 'Actualizar Correo',
            input: 'email',
            inputLabel: 'Ingresa tu nueva dirección de correo electrónico',
            inputPlaceholder: 'nuevo@ejemplo.com',
            showCancelButton: true,
            confirmButtonText: 'Actualizar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#3B82F6',
            inputValidator: (value) => {
                if (!value) {
                    return 'Debes ingresar un correo válido';
                }
            }
        });

        if (newEmail) {
            Swal.fire({
                title: 'Enviando código...',
                text: 'Por favor espera mientras verificamos la dirección.',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            try {
                await authService.actualizarEmail(newEmail);
                await Swal.fire({
                    title: '¡Correo Enviado!',
                    text: `Se ha enviado un código de verificación a ${newEmail}.`,
                    icon: 'success',
                    confirmButtonText: 'Ingresar Código'
                });
                window.location.reload();
                
            } catch (error) {
                console.error("Error al actualizar email:", error);
                Swal.close(); 
            }
        }
    };

    const mostrarInfoBandera = (bandera) => {
        Swal.fire({
            title: 'Advertencia de Conducta',
            html: `
                <div class="text-left">
                    <p class="mb-4"><strong>Motivo:</strong> ${bandera.motivo}</p>
                    <div class="p-3 bg-red-50 border-l-4 border-red-500 text-red-700">
                        <p class="text-sm">Si acumulas faltas graves, tu cuenta podría ser bloqueada permanentemente.</p>
                    </div>
                    <p class="text-xs text-gray-500 mt-4 text-right">Fecha: ${new Date(bandera.createdAt).toLocaleDateString()}</p>
                </div>
            `,
            icon: 'warning',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#d33'
        });
    };

    if (loading) return <div className="flex justify-center p-10">Cargando perfil...</div>;
    if (!perfil) return <div className="text-center p-10">No se encontró información del usuario.</div>;

    const estaBloqueado = perfil.estado.includes('bloqueado');
    const banderasActivas = perfil.banderas ? perfil.banderas.filter(b => b.estado === 'activa') : [];
    const cuentaLimpia = !estaBloqueado && banderasActivas.length === 0;

    const esProfesional = perfil.profesionalId || perfil.rol === 'profesional';

    const handleProfesionalClick = () => {
        if (esProfesional) {
            navigate('/perfil-profesional'); 
        } else {
            navigate('/crear-perfil-profesional');
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-24 relative">
        
            <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
                <div className="bg-blue-600 h-32 w-full relative">
                    <div className="absolute -bottom-12 left-8">
                        
                        <div 
                            className="w-24 h-24 bg-white rounded-full p-1 shadow-lg cursor-pointer group relative"
                            onClick={() => setActiveModal('foto')} 
                        >
                            <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center text-gray-500 overflow-hidden relative">
                                {perfil.foto ? (
                                     <img src={perfil.foto} alt="Perfil" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={40} />
                                )}
                                
                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                                    <Edit size={20} className="text-white" />
                                </div>
                            </div>
                            
                            <div className="absolute bottom-0 right-0 bg-blue-600 text-white p-1 rounded-full border-2 border-white shadow-sm">
                                <Edit size={12} />
                            </div>
                        </div>

                    </div>
                </div>
                
                <div className="pt-16 pb-6 px-8">
                    <h1 className="text-3xl font-bold text-gray-800 capitalize">
                        {perfil.nombre} {perfil.apellido}
                    </h1>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium 
                            ${perfil.rol === 'admin' ? 'bg-purple-100 text-purple-700' : 
                              perfil.rol === 'profesional' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                            {perfil.rol}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Información */}
                <div className="space-y-6">
                    
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2 flex items-center gap-2">
                            <User size={20}/> Datos Personales
                        </h2>
                        <ul className="space-y-4">
                            <li className="flex items-center gap-3 text-gray-600">
                                <Mail className="text-blue-500" size={20} />
                                <span>{perfil.email}</span>
                            </li>
                            <li className="flex items-center gap-3 text-gray-600">
                                <Phone className="text-blue-500" size={20} />
                                <span>{perfil.telefono || 'Sin teléfono'}</span>
                            </li>
                            <li className="flex items-center gap-3 text-gray-600">
                                <Calendar className="text-blue-500" size={20} />
                                <span>Nacimiento: {perfil.fechaNacimiento ? new Date(perfil.fechaNacimiento).toLocaleDateString() : 'No definida'}</span>
                            </li>
                        </ul>
                    </div>

                    <button
                        onClick={handleProfesionalClick}
                        className={`w-full p-4 rounded-lg shadow-md border transition-all flex items-center justify-between group
                            ${esProfesional 
                                ? 'bg-gradient-to-r from-blue-600 to-blue-700 border-transparent text-white hover:shadow-lg' 
                                : 'bg-white border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${esProfesional ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-600'}`}>
                                <Briefcase size={24} />
                            </div>
                            <div className="text-left">
                                <span className="block font-bold text-lg leading-tight">
                                    {esProfesional ? 'Mi Perfil Profesional' : 'Crea tu perfil profesional'}
                                </span>
                                <span className={`text-xs ${esProfesional ? 'text-blue-100' : 'text-blue-500'}`}>
                                    {esProfesional ? 'Gestionar mis servicios y horarios' : 'Crea tu propio perfil y ofrece servicios'}
                                </span>
                            </div>
                        </div>
                        {!esProfesional && <Edit size={20} className="text-blue-400 group-hover:text-blue-600" />}
                    </button>

                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2 flex items-center gap-2">
                            {cuentaLimpia ? <ShieldCheck size={20}/> : <ShieldAlert size={20}/>} 
                            Estado de Cuenta
                        </h2>

                        {cuentaLimpia ? (
                            <div className="flex flex-col items-center justify-center p-4 text-center">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
                                    <CheckCircle size={32} />
                                </div>
                                <h3 className="text-lg font-medium text-green-700">¡Todo en orden!</h3>
                                <p className="text-gray-500 text-sm mt-1">Tu cuenta está activa y no presenta restricciones.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {estaBloqueado && (
                                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                                        <p className="text-red-700 font-bold flex items-center gap-2">
                                            <ShieldAlert size={18}/> Cuenta Bloqueada
                                        </p>
                                        
                                        {perfil.estado === 'bloqueado_temporal' && perfil.fechaDesbloqueo && (
                                            <p className="text-sm text-red-600 mt-1">
                                                Hasta el: <span className="font-mono font-medium">{new Date(perfil.fechaDesbloqueo).toLocaleString()}</span>
                                            </p>
                                        )}
                                        {perfil.estado === 'bloqueado_permanente' && (
                                            <p className="text-sm text-red-600 mt-1">Suspensión permanente.</p>
                                        )}

                                        <button 
                                            onClick={() => setActiveModal('apelacion')} 
                                            className="mt-3 w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded text-sm font-medium transition"
                                        >
                                            Solicitar Apelación
                                        </button>
                                    </div>
                                )}

                                {banderasActivas.length > 0 && (
                                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                                        <p className="text-orange-800 font-medium flex items-center gap-2 mb-2">
                                            <Flag size={18}/> Advertencias Activas ({banderasActivas.length})
                                        </p>
                                        <ul className="text-sm text-orange-700 space-y-1 list-disc pl-4">
                                            {banderasActivas.map((b, i) => (
                                                <li key={i}>{b.motivo}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Configuración */}
                <div className="bg-white p-6 rounded-lg shadow-md h-fit">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2 flex items-center gap-2">
                        <Settings size={20}/> Configuración
                    </h2>
                    
                    <div className="space-y-3">
                        <button 
                            onClick={() => setActiveModal('editar')}
                            className="flex items-center justify-between w-full p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition">
                                    <Edit size={20} />
                                </div>
                                <span className="font-medium text-gray-700">Actualizar Datos</span>
                            </div>
                            <span className="text-gray-400 text-sm">Editar</span>
                        </button>

                        <button 
                            onClick={handleCambiarEmail}
                            className="flex items-center justify-between w-full p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition">
                                    <AtSign size={20} />
                                </div>
                                <span className="font-medium text-gray-700">Cambiar Correo</span>
                            </div>
                            <span className="text-gray-400 text-sm">Actualizar</span>
                        </button>

                        <button 
                            onClick={() => setActiveModal('password')}
                            className="flex items-center justify-between w-full p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-yellow-100 text-yellow-600 rounded-lg group-hover:bg-yellow-600 group-hover:text-white transition">
                                    <Key size={20} />
                                </div>
                                <span className="font-medium text-gray-700">Seguridad</span>
                            </div>
                            <span className="text-gray-400 text-sm">Cambiar contraseña</span>
                        </button>

                        <button 
                            onClick={handleCerrarSesion}
                            className="flex items-center justify-between w-full p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-200 text-gray-600 rounded-lg group-hover:bg-gray-600 group-hover:text-white transition">
                                    <LogOut size={20} />
                                </div>
                                <span className="font-medium text-gray-700">Cerrar Sesión</span>
                            </div>
                            <span className="text-gray-400 text-sm">Salir</span>
                        </button>

                        <div className="pt-4 mt-4 border-t border-gray-100">
                            {perfil.historico ? (
                                <button 
                                    onClick={handleEliminarCuenta}
                                    className="flex items-center justify-between w-full p-4 bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition group text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-red-200 text-red-700 rounded-lg group-hover:bg-red-600 group-hover:text-white transition">
                                            <Trash2 size={20} />
                                        </div>
                                        <div>
                                            <span className="font-medium text-red-700 block">Eliminar Cuenta</span>
                                            <span className="text-xs text-red-500">Acción irreversible</span>
                                        </div>
                                    </div>
                                </button>
                            ) : (
                                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
                                    <p className="text-sm text-gray-500 mb-1 font-medium">No puedes eliminar tu cuenta</p>
                                    <p className="text-xs text-gray-400">
                                        Tienes un historial de servicios activo.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {banderasActivas.length > 0 && (
                <div className="fixed bottom-6 right-6 flex flex-col items-end gap-2 z-40">
                    {banderasActivas.map((bandera, index) => (
                        <button
                            key={bandera._id || index}
                            onClick={() => mostrarInfoBandera(bandera)}
                            className="flex items-center justify-center w-12 h-12 bg-red-100 text-red-600 rounded-full shadow-lg border-2 border-red-500 hover:bg-red-600 hover:text-white transition-all transform hover:scale-110"
                        >
                            <Flag size={20} fill="currentColor" />
                        </button>
                    ))}
                </div>
            )}

            {activeModal === 'editar' && (
                <EditarPerfil 
                    usuario={perfil} 
                    onClose={() => setActiveModal(null)} 
                    onSuccess={cargarPerfil} 
                />
            )}

            {activeModal === 'password' && (
                <CambiarContraseña 
                    onClose={() => setActiveModal(null)} 
                />
            )}

            {activeModal === 'apelacion' && (
                <CrearApelacion 
                    onClose={() => setActiveModal(null)} 
                    onSuccess={cargarPerfil}
                />
            )}

            {activeModal === 'foto' && (
                <SubirFotoPerfil 
                    onClose={() => setActiveModal(null)} 
                    onSuccess={cargarPerfil} 
                    currentFoto={perfil.foto} 
                />
            )}

        </div>
    );
};

export default PerfilPersonal;