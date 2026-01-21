import { useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import { actualizarEmailSchema } from '../../schemas/auth.schema.js';
import { authService } from '../../utils/Services/auth.service';
import Swal from 'sweetalert2';
import { AlertCircle } from 'lucide-react';

const CambiarEmailModal = ({ currentEmail, onEmailUpdated, onCancel }) => {
    const { 
        register, 
        handleSubmit, 
        formState: { errors } 
    } = useForm({
        resolver: zodResolver(actualizarEmailSchema),
        mode: "onChange",
        defaultValues: { newEmail: currentEmail }
    });

    const handleUpdate = async (data) => {
        try {
            await authService.actualizarEmail(data.newEmail);
            Swal.fire({
                icon: 'success',
                title: 'Correo Actualizado',
                text: 'Se envió un código al nuevo correo.',
                timer: 1500,
                showConfirmButton: false
            });
            onEmailUpdated(data.newEmail); 
        } catch (error) {
            Swal.fire('Error', error.response?.data?.message || 'Error al actualizar', 'error');
        }
    };

    return (
        <div className="fixed inset-0 bg-transparent z-50 bg-opacity-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-sm">
                <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">Corregir Correo</h3>
                
                <form onSubmit={handleSubmit(handleUpdate)}>
                    <div className="mb-4">
                        <input 
                            type="email" 
                            {...register('newEmail')}
                            className={`w-full p-2 border rounded focus:outline-none focus:ring-2 ${errors.newEmail ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-500'}`}
                        />
                        {errors.newEmail && (
                            <div className="flex items-center gap-1 mt-1 text-xs text-red-500 font-medium">
                                <AlertCircle size={12} /> <span>{errors.newEmail.message}</span>
                            </div>
                        )}
                    </div>
                    
                    <div className="flex gap-2">
                        <button 
                            type="submit" 
                            className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                        >
                            Actualizar
                        </button>
                        <button 
                            type="button"
                            onClick={onCancel} 
                            className="flex-1 bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300 transition"
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CambiarEmailModal;