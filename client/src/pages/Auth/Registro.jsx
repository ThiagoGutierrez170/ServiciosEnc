import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../../schemas/auth.schema.js';
import { authService } from '../../utils/Services/auth.service.js';
import Swal from 'sweetalert2';
import { AlertCircle } from 'lucide-react';

import VerificarCuentaModal from './VerificarCodigo.jsx'; 
import CambiarEmailModal from './CambiarCorreo.jsx';

function Registro() {
    const { 
        register, 
        handleSubmit, 
        formState: { errors } 
    } = useForm({
        resolver: zodResolver(registerSchema),
        mode: "onChange"
    });
    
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
                text: 'Hemos enviado un código a tu correo.',
                timer: 2000,
                showConfirmButton: false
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

    const ErrorMessage = ({ error }) => error ? (
        <div className="flex items-center gap-1 mt-1 text-xs text-red-500 font-medium animate-pulse">
            <AlertCircle size={12} /> <span>{error.message}</span>
        </div>
    ) : null;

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
                                    {...register('nombre')} 
                                    placeholder="Nombre" 
                                    className={`w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.nombre ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                />
                                <ErrorMessage error={errors.nombre} />
                            </div>
                            <div>
                                <input 
                                    type="text" 
                                    {...register('apellido')} 
                                    placeholder="Apellido" 
                                    className={`w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.apellido ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                />
                                <ErrorMessage error={errors.apellido} />
                            </div>
                        </div>

                        <div>
                            <input 
                                type="text" 
                                {...register('telefono')} 
                                placeholder="Teléfono" 
                                className={`w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.telefono ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                            />
                            <ErrorMessage error={errors.telefono} />
                        </div>
                        
                        <div>
                            <label className="text-xs text-gray-500 ml-1">Fecha de Nacimiento</label>
                            <input 
                                type="date" 
                                {...register('fechaNacimiento')} 
                                className={`w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.fechaNacimiento ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                            />
                            <ErrorMessage error={errors.fechaNacimiento} />
                        </div>
                        
                        <div>
                            <input 
                                type="email" 
                                {...register('email')} 
                                placeholder="Correo Electrónico" 
                                className={`w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                            />
                            <ErrorMessage error={errors.email} />
                        </div>
                        
                        <div>
                            <input 
                                type="password" 
                                {...register('password')} 
                                placeholder="Contraseña" 
                                className={`w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.password ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                            />
                            <ErrorMessage error={errors.password} />
                        </div>
                        
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition duration-300 font-semibold disabled:bg-blue-300 disabled:cursor-not-allowed"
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