import { useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import { verificarCuentaSchema } from '../../schemas/auth.schema.js'; 
import { authService } from '../../utils/Services/auth.service';
import Swal from 'sweetalert2';
import { AlertCircle } from 'lucide-react';

const VerificarCuentaModal = ({ email, onVerified, onChangeEmailClick, isStandalone = false }) => {
    const { 
        register, 
        handleSubmit, 
        formState: { errors } 
    } = useForm({
        resolver: zodResolver(verificarCuentaSchema),
        mode: "onChange"
    });

    const handleVerificar = async (data) => {
        try {
            await authService.verificarCuenta(data.codigoVerificacion);
            
            await Swal.fire({
                icon: 'success',
                title: '¡Cuenta Verificada!',
                text: 'Tu cuenta ha sido activada correctamente.',
                timer: 1500,
                showConfirmButton: false
            });
            
            onVerified(); 
        } catch (error) {
            Swal.fire('Error', error.response?.data?.message || 'Código incorrecto', 'error');
        }
    };

    const handleReenviar = async () => {
        try {
            await authService.reenviarCodigo();
            Swal.fire('Enviado', 'Revisa tu correo nuevamente.', 'info');
        } catch (error) {
            console.log(error);
            Swal.fire('Error', 'No se pudo reenviar.', 'error');
        }
    };

    const containerClasses = isStandalone 
        ? "bg-white rounded-lg shadow-xl p-8 w-full max-w-md text-center"
        : "bg-white rounded-lg shadow-2xl p-6 w-full max-w-sm text-center animate-fade-in-down";

    const wrapperClasses = isStandalone
        ? "w-full max-w-md"
        : "fixed inset-0 bg-transparent z-50 bg-opacity-50 flex justify-center items-center p-4";

    return (
        <div className={wrapperClasses}>
            <div className={containerClasses}>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Verifica tu cuenta</h3>
                <p className="text-gray-600 mb-6 text-sm">
                    Hemos enviado un código a:<br/> 
                    <span className="font-semibold text-blue-600">{email}</span>
                </p>
                
                <form onSubmit={handleSubmit(handleVerificar)}>
                    <input 
                        type="text" 
                        placeholder="Código de 6 dígitos" 
                        {...register('codigoVerificacion')}
                        className={`w-full text-center text-2xl tracking-widest p-2 border-2 rounded mb-2 focus:outline-none ${errors.codigoVerificacion ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:border-green-500'}`}
                        maxLength={6}
                    />
                    {errors.codigoVerificacion && (
                        <div className="flex justify-center items-center gap-1 mb-4 text-xs text-red-500 font-medium">
                            <AlertCircle size={12} /> <span>{errors.codigoVerificacion.message}</span>
                        </div>
                    )}
                    
                    <button 
                        type="submit" 
                        className="w-full bg-green-500 text-white py-2 rounded font-bold hover:bg-green-600 transition mb-4 mt-2"
                    >
                        Verificar Cuenta
                    </button>
                </form>
                
                <div className="flex justify-center space-x-4 text-sm mt-4 pt-4 border-t border-gray-100">
                    <button onClick={handleReenviar} type="button" className="text-blue-500 hover:underline">
                        Reenviar código
                    </button>
                    <span className="text-gray-300">|</span>
                    <button onClick={onChangeEmailClick} type="button" className="text-gray-500 hover:underline">
                        Cambiar email
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VerificarCuentaModal;