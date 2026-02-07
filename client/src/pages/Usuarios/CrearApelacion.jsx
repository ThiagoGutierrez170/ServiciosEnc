import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { crearApelacionSchema } from '../../schemas/usuario.schema.js';
import { usuariosService } from '../../utils/Services/usuarios.service.js';
import Swal from 'sweetalert2';
import { X, Send, ShieldAlert, AlertCircle } from 'lucide-react';

const CrearApelacion = ({ onClose, onSuccess }) => {
    const { 
        register, 
        handleSubmit, 
        watch, 
        formState: { errors, isValid } 
    } = useForm({
        resolver: zodResolver(crearApelacionSchema),
        mode: "onChange"
    });

    const [loading, setLoading] = useState(false);
    const motivoValue = watch('motivo', ''); 

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await usuariosService.crearApelacion(data);
            
            await Swal.fire({
                icon: 'success', 
                title: 'Apelación Enviada',
                text: 'Tu caso será revisado por un administrador.', 
                timer: 2000,
                showConfirmButton: false
            });
            
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Error', 
                text: error.response?.data?.message || 'No se pudo enviar la apelación'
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100">
                
                <div className="bg-orange-600 p-4 flex justify-between items-center text-white shadow-md">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <ShieldAlert size={20} /> Crear Apelación
                    </h2>
                    <button 
                        onClick={onClose} 
                        className="hover:bg-orange-700 p-1.5 rounded-full transition focus:outline-none focus:ring-2 focus:ring-white"
                    >
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                    <div className="bg-orange-50 border-l-4 border-orange-500 p-4 text-sm text-orange-800 rounded-r-md">
                        <p className="font-semibold mb-1">Importante:</p>
                        Estás a punto de solicitar una revisión manual de tu cuenta. Explica claramente por qué consideras que el bloqueo o sanción es incorrecto.
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Motivo de la apelación
                        </label>
                        <textarea
                            {...register("motivo")}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none transition-colors min-h-[150px] resize-none 
                                ${errors.motivo 
                                    ? 'border-red-500 focus:ring-2 focus:ring-red-200' 
                                    : 'border-gray-300 focus:ring-2 focus:ring-orange-200 focus:border-orange-500'
                                }`}
                            placeholder="Ej: Hola, creo que hubo un error porque..."
                        ></textarea>
                        
                        <div className="flex justify-between items-start mt-1.5">
                            <div className="flex-1 mr-4">
                                <ErrorMessage error={errors.motivo} />
                            </div>
                            <span className={`text-xs font-mono transition-colors ${
                                motivoValue.length < 10 ? 'text-gray-400' : 
                                errors.motivo ? 'text-red-500' : 'text-green-600'
                            }`}>
                                {motivoValue.length} caracteres
                            </span>
                        </div>
                    </div>

                    <div className="pt-2 flex justify-end gap-3 border-t border-gray-100 mt-4">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            disabled={loading}
                            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition text-sm font-medium"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading || !isValid} 
                            className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm font-medium"
                        >
                            {loading ? (
                                'Enviando...'
                            ) : (
                                <>
                                    <Send size={16} /> Enviar Solicitud
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CrearApelacion;