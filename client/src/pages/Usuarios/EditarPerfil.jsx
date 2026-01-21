import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { editarUsuarioSchema } from '../../schemas/usuario.schema.js'; 
import { usuariosService } from '../../utils/Services/usuarios.service.js';
import Swal from 'sweetalert2';
import { X, Save, User, Phone, Calendar, AlertCircle } from 'lucide-react';

const EditarPerfil = ({ usuario, onClose, onSuccess }) => {
    const { register, handleSubmit, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(editarUsuarioSchema),
        mode: "onChange"
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (usuario) {
            setValue('nombre', usuario.nombre || '');
            setValue('apellido', usuario.apellido || '');
            setValue('telefono', usuario.telefono || '');
            if (usuario.fechaNacimiento) {
                setValue('fechaNacimiento', new Date(usuario.fechaNacimiento).toISOString().split('T')[0]);
            }
        }
    }, [usuario, setValue]);

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            const datosParaEnviar = Object.fromEntries(
                Object.entries(data).filter(([, v]) => v !== '' && v !== null)
            );

            await usuariosService.editarPerfil(datosParaEnviar);
            
            const Toast = Swal.mixin({
                toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, timerProgressBar: true
            });
            Toast.fire({ icon: 'success', title: 'Perfil actualizado correctamente' });

            onSuccess();
            onClose();
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'No se pudo actualizar el perfil',
                confirmButtonColor: '#d33'
            });
        } finally {
            setLoading(false);
        }
    };

    const ErrorMessage = ({ error }) => error ? (
        <div className="flex items-center gap-1 mt-1 text-xs text-red-500 font-medium animate-pulse">
            <AlertCircle size={12} /> <span>{error.message}</span>
        </div>
    ) : null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
                <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
                    <h2 className="text-lg font-bold flex items-center gap-2"><User size={20} /> Editar Información</h2>
                    <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded-full transition"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                            <input type="text" {...register("nombre")} className={`w-full px-3 py-2 border rounded-lg focus:outline-none transition-colors ${errors.nombre ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`} />
                            <ErrorMessage error={errors.nombre} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                            <input type="text" {...register("apellido")} className={`w-full px-3 py-2 border rounded-lg focus:outline-none transition-colors ${errors.apellido ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`} />
                            <ErrorMessage error={errors.apellido} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                            <input type="tel" {...register("telefono")} className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none transition-colors ${errors.telefono ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`} />
                        </div>
                        <ErrorMessage error={errors.telefono} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-3 text-gray-400" size={18} />
                            <input type="date" {...register("fechaNacimiento")} className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none transition-colors ${errors.fechaNacimiento ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`} />
                        </div>
                        <ErrorMessage error={errors.fechaNacimiento} />
                    </div>

                    {errors.root && <div className="p-3 bg-red-100 text-red-700 text-sm rounded-lg text-center">{errors.root.message}</div>}

                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition">Cancelar</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition disabled:opacity-50">
                            <Save size={18} /> {loading ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
export default EditarPerfil;