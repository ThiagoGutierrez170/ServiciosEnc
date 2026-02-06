import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../../schemas/auth.schema.js'; 
import { authService } from '../../utils/Services/auth.service.js'; 
import { useAuth } from '../../context/useAuth.js'; 
import Swal from 'sweetalert2';
import { Mail, Lock, AlertCircle, LogIn } from 'lucide-react';

import RecuperarPasswordModal from './components/RecuperarPassword.jsx';
import CrearNuevaPasswordModal from './components/CrearNuevaPassword.jsx';

const Login = () => {
    const { 
        register, 
        handleSubmit, 
        formState: { errors } 
    } = useForm({
        resolver: zodResolver(loginSchema),
        mode: "onChange"
    });

    const [loading, setLoading] = useState(false);
    
    const [activeModal, setActiveModal] = useState(null); 
    const [tempEmail, setTempEmail] = useState(''); 

    const navigate = useNavigate();
    const { login } = useAuth();

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await authService.login(data.email, data.password);

            const usuarioLogueado = await login();

            const Toast = Swal.mixin({
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true
            });
            Toast.fire({
                icon: 'success',
                title: '¡Bienvenido de nuevo!'
            });

            if (usuarioLogueado && !usuarioLogueado.verificado) {
                navigate('/verificar-cuenta');
            } else {
                navigate('/home');
            }

        } catch (error) {
            Swal.fire({
                title: 'Error de acceso',
                text: error.response?.data?.message || 'Credenciales incorrectas o error de conexión',
                icon: 'error',
                confirmButtonColor: '#d33',
                confirmButtonText: 'Intentar de nuevo'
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

    const handleRecuperacionExitosa = (email) => {
        setTempEmail(email);
        setActiveModal('nuevaPassword');
    };

    const handlePasswordCambiada = () => {
        setActiveModal(null);
        setTempEmail('');
        Swal.fire({
            title: '¡Contraseña Actualizada!',
            text: 'Tu contraseña ha sido restablecida exitosamente. Ahora puedes iniciar sesión.',
            icon: 'success',
            confirmButtonColor: '#2563EB'
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 relative">
            <div className="w-full max-w-sm bg-white rounded-xl shadow-2xl overflow-hidden animate-fade-in-up relative z-10">
                
                <div className="bg-blue-600 p-6 text-center">
                    <h2 className="text-2xl font-bold text-white mb-1">Iniciar Sesión</h2>
                    <p className="text-blue-100 text-sm">Ingresa a tu cuenta para continuar</p>
                </div>

                <div className="p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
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
                                    autoComplete="username"
                                />
                            </div>
                            <ErrorMessage error={errors.email} />
                        </div>

                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="password"
                                    {...register("password")}
                                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none transition-colors
                                        ${errors.password 
                                            ? 'border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50' 
                                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="********"
                                    autoComplete="current-password"
                                />
                            </div>
                            <ErrorMessage error={errors.password} />
                            
                            {/* enlace para recuperar mi contraseña */}
                            <div className="flex justify-end mt-1">
                                <button
                                    type="button"
                                    onClick={() => setActiveModal('recuperar')}
                                    className="text-xs text-blue-600 hover:text-blue-800 hover:underline font-medium"
                                >
                                    ¿Olvidaste tu contraseña?
                                </button>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading} 
                            className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 transition duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform active:scale-95"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Verificando...</span>
                                </>
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    <span>Entrar</span>
                                </>
                            )}
                        </button>

                        <div className="text-center mt-6 pt-4 border-t border-gray-100">
                            <p className="text-sm text-gray-600">
                                ¿No tienes cuenta?{' '}
                                <Link to="/registro" className="text-blue-600 hover:text-blue-800 font-bold hover:underline transition-colors">
                                    Regístrate aquí
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>

            {/* MODALES */}
            {activeModal === 'recuperar' && (
                <RecuperarPasswordModal 
                    onClose={() => setActiveModal(null)}
                    onSuccess={handleRecuperacionExitosa}
                />
            )}

            {activeModal === 'nuevaPassword' && (
                <CrearNuevaPasswordModal 
                    email={tempEmail}
                    onClose={() => setActiveModal(null)}
                    onSuccess={handlePasswordCambiada}
                />
            )}

        </div>
    );
};

export default Login;