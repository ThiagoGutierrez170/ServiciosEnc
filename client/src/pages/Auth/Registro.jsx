import { useState } from "react";
import { useForm } from "react-hook-form";
import { authService } from '../../utils/Services/auth.service.js';
import Swal from 'sweetalert2';

import VerificarCuentaModal from './VerificarCodigo.jsx'; 
import CambiarEmailModal from './CambiarCorreo.jsx';

function Registro() {
    const { register, handleSubmit, formState: { errors } } = useForm();
    
    const [step, setStep] = useState('registro'); 
    const [emailRegistrado, setEmailRegistrado] = useState('');
    const [loading, setLoading] = useState(false);

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await authService.registro(data);

            setEmailRegistrado(data.email);
            setStep('verificar');

            Swal.fire({
            icon: 'success',
            title: 'Registro exitoso',
            text: 'Revisa tu correo para verificar tu cuenta',
            });

        } catch (error) {
            Swal.fire(
            'Error',
            error.response?.data?.message || 'Error al registrar',
            'error'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8">
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Crear Cuenta</h2>
                
                {step === 'registro' && (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <input 
                                    type="text" 
                                    {...register('nombre', { required: "Requerido" })} 
                                    placeholder="Nombre" 
                                    className={`w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.nombre ? 'border-red-500' : 'border-gray-300'}`}
                                />
                                {errors.nombre && <span className="text-xs text-red-500">{errors.nombre.message}</span>}
                            </div>
                            <div>
                                <input 
                                    type="text" 
                                    {...register('apellido', { required: "Requerido" })} 
                                    placeholder="Apellido" 
                                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <input 
                            type="text" 
                            {...register('telefono', { required: "Teléfono requerido" })} 
                            placeholder="Teléfono" 
                            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        
                        <div>
                            <label className="text-xs text-gray-500 ml-1">Fecha de Nacimiento</label>
                            <input 
                                type="date" 
                                {...register('fechaNacimiento', { required: "Fecha requerida" })} 
                                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        
                        <div>
                            <input 
                                type="email" 
                                {...register('email', { required: "Email requerido" })} 
                                placeholder="Correo Electrónico" 
                                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        
                        <div>
                            <input 
                                type="password" 
                                {...register('password', { required: "Requerido", minLength: { value: 6, message: "Mín. 6 caracteres" } })} 
                                placeholder="Contraseña" 
                                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {errors.password && <span className="text-xs text-red-500">{errors.password.message}</span>}
                        </div>
                        
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition duration-300 font-semibold disabled:bg-blue-300"
                        >
                            {loading ? 'Procesando...' : 'Registrarse'}
                        </button>

                        <p className="text-center text-sm text-gray-600 mt-4">
                            ¿Ya tienes cuenta? <a href="/login" className="text-blue-600 hover:underline">Inicia Sesión</a>
                        </p>
                    </form>
                )}

                {/* --- POP-UPS --- */}
                {step === 'verificar' && (
                    <VerificarCuentaModal 
                    email={emailRegistrado}
                    onVerified={() => {
                        window.location.href = '/home';
                    }}
                    onChangeEmailClick={() => setStep('cambiarEmail')}
                    />
                )}

                {step === 'cambiarEmail' && (
                    <CambiarEmailModal 
                        currentEmail={emailRegistrado}
                        onEmailUpdated={(newEmail) => {
                            setEmailRegistrado(newEmail);
                            setStep('verificar');
                        }}
                        onCancel={() => setStep('verificar')}
                    />
                )}
            </div>
        </div>
    );
};

export default Registro;