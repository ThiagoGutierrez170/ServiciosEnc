import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { recuperarPasswordSchema } from '../../../schemas/auth.schema.js';
import { authService } from '../../../utils/Services/auth.service.js';
import { X, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

const RecuperarPassword = ({ onClose, onSuccess }) => {
    const { 
        register, 
        handleSubmit, 
        formState: { errors } 
    } = useForm({
        resolver: zodResolver(recuperarPasswordSchema),
        mode: "onChange"
    });

    const [loading, setLoading] = useState(false);

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await authService.recuperarPassword(data.email);
            onSuccess(data.email);
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'No se pudo enviar el código.',
                confirmButtonColor: '#d33'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up">
                <div className="flex justify-between items-center p-4 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">Recuperar Contraseña</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    <p className="text-sm text-gray-600 mb-6">
                        Ingresa tu correo electrónico y te enviaremos un código de verificación.
                    </p>

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-bold mb-2">Correo Electrónico</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="email"
                                    {...register("email")}
                                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none transition-colors
                                        ${errors.email 
                                            ? 'border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50' 
                                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="ejemplo@correo.com"
                                />
                            </div>
                            {errors.email && (
                                <div className="flex items-center gap-1 mt-1 text-xs text-red-500 font-medium animate-pulse">
                                    <AlertCircle size={12} />
                                    <span>{errors.email.message}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition flex items-center gap-2 disabled:bg-blue-300 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Enviando...' : (
                                    <>
                                        Enviar Código <ArrowRight size={18} />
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

export default RecuperarPassword;