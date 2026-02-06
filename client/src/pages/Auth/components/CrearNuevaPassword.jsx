import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { crearNuevaPasswordSchema } from '../../../schemas/auth.schema.js';
import { authService } from '../../../utils/Services/auth.service.js';
import { X, Key, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

const CrearNuevaPassword = ({ email, onClose, onSuccess }) => {
    const { 
        register, 
        handleSubmit, 
        setValue,
        formState: { errors } 
    } = useForm({
        resolver: zodResolver(crearNuevaPasswordSchema),
        mode: "onChange"
    });

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (email) {
            setValue('email', email);
        }
    }, [email, setValue]);

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            const payload = {
                email: email, 
                codigoVerificacion: data.codigoVerificacion,
                newPassword: data.newPassword,
                confirmPassword: data.confirmPassword
            };

            await authService.crearNuevaPassword(payload);
            
            onSuccess();
        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'No se pudo restablecer la contraseña.',
                confirmButtonColor: '#d33'
            });
        } finally {
            setLoading(false);
        }
    };

    const ErrorMessage = ({ error }) => {
        if (!error) return null;
        return (
            <div className="flex items-center gap-1 mt-1 text-xs text-red-500 font-medium animate-pulse">
                <AlertCircle size={12} />
                <span>{error.message}</span>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up">
                <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-blue-50">
                    <h3 className="text-lg font-bold text-blue-800">Restablecer Contraseña</h3>
                    <button onClick={onClose} className="text-blue-400 hover:text-blue-600 transition">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                        Hemos enviado un código a <strong>{email}</strong>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2">Código de Verificación</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Key className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    {...register("codigoVerificacion")}
                                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none transition-colors tracking-widest font-mono
                                        ${errors.codigoVerificacion 
                                            ? 'border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50' 
                                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="XXXXXX"
                                    maxLength={6}
                                />
                            </div>
                            <ErrorMessage error={errors.codigoVerificacion} />
                        </div>

                        {/* Nueva Contraseña */}
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2">Nueva Contraseña</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="password"
                                    {...register("newPassword")}
                                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none transition-colors
                                        ${errors.newPassword 
                                            ? 'border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50' 
                                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="Mínimo 8 caracteres"
                                />
                            </div>
                            <ErrorMessage error={errors.newPassword} />
                        </div>

                        {/* Confirmar Contraseña */}
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2">Confirmar Contraseña</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <CheckCircle className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="password"
                                    {...register("confirmPassword")}
                                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none transition-colors
                                        ${errors.confirmPassword 
                                            ? 'border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50' 
                                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="Repite la contraseña"
                                />
                            </div>
                            <ErrorMessage error={errors.confirmPassword} />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-4 bg-green-600 text-white py-2.5 rounded-lg font-bold hover:bg-green-700 transition duration-200 shadow-md disabled:bg-green-300 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Restableciendo...' : 'Cambiar Contraseña'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CrearNuevaPassword;