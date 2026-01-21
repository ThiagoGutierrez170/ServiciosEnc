import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { crearApelacionSchema } from '../../schemas/usuario.schema.js';
import { usuariosService } from '../../utils/Services/usuarios.service.js';
import Swal from 'sweetalert2';
import { X, Send, ShieldAlert, AlertCircle } from 'lucide-react';

const CrearApelacion = ({ onClose, onSuccess }) => {
    const { register, handleSubmit, watch, formState: { errors } } = useForm({
        resolver: zodResolver(crearApelacionSchema),
        mode: "onChange"
    });
    const [loading, setLoading] = useState(false);
    const motivoValue = watch('motivo', ''); 

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await usuariosService.crearApelacion({ motivo: data.motivo });
            await Swal.fire({
                icon: 'success', title: 'Apelación Enviada',
                text: 'Tu caso será revisado por un administrador.', timer: 2000
            });
            onSuccess();
            onClose();
        } catch (error) {
            Swal.fire('Error', error.response?.data?.message || 'Error al enviar apelación', 'error');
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
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up">
                <div className="bg-orange-600 p-4 flex justify-between items-center text-white">
                    <h2 className="text-lg font-bold flex items-center gap-2"><ShieldAlert size={20} /> Crear Apelación</h2>
                    <button onClick={onClose} className="hover:bg-orange-700 p-1 rounded-full transition"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
                    <div className="bg-orange-50 border-l-4 border-orange-500 p-4 text-sm text-orange-800">
                        Estás a punto de solicitar una revisión manual de tu cuenta. Explica claramente por qué consideras que el bloqueo o sanción es incorrecto.
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Motivo de la apelación</label>
                        <textarea
                            {...register("motivo")}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none min-h-[150px] resize-none ${errors.motivo ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-orange-500'}`}
                            placeholder="Explica tu situación aquí..."
                        ></textarea>
                        
                        <div className="flex justify-between mt-1">
                            <div className="flex-1"><ErrorMessage error={errors.motivo} /></div>
                            <p className={`text-xs ${motivoValue.length < 30 ? 'text-orange-500' : 'text-green-600'}`}>
                                {motivoValue.length} / 30 caracteres mínimos
                            </p>
                        </div>
                    </div>

                    <div className="pt-2 flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition">Cancelar</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg flex items-center gap-2 transition disabled:opacity-50">
                            <Send size={18} /> {loading ? 'Enviando...' : 'Enviar Solicitud'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
export default CrearApelacion;