import { useState } from 'react';
import { useForm } from 'react-hook-form'; 
import { zodResolver } from '@hookform/resolvers/zod';
import { cambiarPasswordSchema } from '../../schemas/usuario.schema.js';
import { usuariosService } from '../../utils/Services/usuarios.service'; 
import Swal from 'sweetalert2';
import { X, Lock, CheckCircle, AlertCircle } from 'lucide-react';

const CambiarContraseña = ({ onClose }) => {
    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(cambiarPasswordSchema),
        mode: "onChange"
    });
    const [loading, setLoading] = useState(false);

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            // Solo enviamos actual y nueva, ignoramos 'confirmar' que era solo para validar
            await usuariosService.cambiarPassword(data.passwordActual, data.newPassword);
            
            await Swal.fire({
                icon: 'success', title: 'Contraseña Actualizada',
                text: 'Tu contraseña ha sido modificada exitosamente.', timer: 2000
            });
            onClose();
        } catch (error) {
            Swal.fire('Error', error.response?.data?.message || 'Error al cambiar la contraseña', 'error');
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
                <div className="bg-yellow-500 p-4 flex justify-between items-center text-white">
                    <h2 className="text-lg font-bold flex items-center gap-2"><Lock size={20} /> Seguridad</h2>
                    <button onClick={onClose} className="hover:bg-yellow-600 p-1 rounded-full transition"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña Actual</label>
                        <input type="password" {...register("passwordActual")} className={`w-full px-3 py-2 border rounded-lg focus:outline-none transition-colors ${errors.passwordActual ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:ring-yellow-500'}`} placeholder="••••••••" />
                        <ErrorMessage error={errors.passwordActual} />
                    </div>

                    <div className="border-t pt-4 mt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nueva Contraseña</label>
                        <input type="password" {...register("newPassword")} className={`w-full px-3 py-2 border rounded-lg focus:outline-none transition-colors ${errors.newPassword ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:ring-yellow-500'}`} placeholder="Mínimo 8 caracteres" />
                        <ErrorMessage error={errors.newPassword} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar Nueva Contraseña</label>
                        <input type="password" {...register("confirmar")} className={`w-full px-3 py-2 border rounded-lg focus:outline-none transition-colors ${errors.confirmar ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:ring-yellow-500'}`} placeholder="Repite la contraseña" />
                        <ErrorMessage error={errors.confirmar} />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition">Cancelar</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg flex items-center gap-2 transition disabled:opacity-50">
                            <CheckCircle size={18} /> {loading ? 'Procesando...' : 'Actualizar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
export default CambiarContraseña;