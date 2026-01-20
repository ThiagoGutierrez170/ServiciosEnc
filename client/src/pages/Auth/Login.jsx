import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../utils/Services/auth.service.js';
import { useAuth } from '../../context/useAuth.js';
import Swal from 'sweetalert2';

const Login = () => {
  const [credenciales, setCredenciales] = useState({ email: '', password: '' });
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const manejarCambio = (e) => {
    setCredenciales({ ...credenciales, [e.target.name]: e.target.value });
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setCargando(true);

    try {
      //se llama al login del backend
      await authService.login(credenciales.email, credenciales.password);

      //se actualiza el contexto
      const usuarioLogueado = await login();

      Swal.fire({
        title: '¡Bienvenido!',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });

      //rediccionar al usuario
      if (!usuarioLogueado.verificado) {
        //si no esta verificado redirigir a verificar cuenta
        navigate('/verificar-cuenta');
      } else {
        //si esta verificado redirigir a home
        navigate('/home');
      }

    } catch (error) {
      Swal.fire(
        'Error',
        error.response?.data?.message || 'Credenciales incorrectas',
        'error'
      );
    } finally {
      setCargando(false);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-sm bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Iniciar Sesión</h2>
        
        <form onSubmit={manejarEnvio} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={credenciales.email}
              onChange={manejarCambio}
              required
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ejemplo@correo.com"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
            <input
              type="password"
              name="password"
              value={credenciales.password}
              onChange={manejarCambio}
              required
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="********"
            />
          </div>

          <button 
            type="submit" 
            disabled={cargando} 
            className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {cargando ? 'Cargando...' : 'Entrar'}
          </button>

          <div className="text-center mt-4">
            <span className="text-sm text-gray-600">¿No tienes cuenta? </span>
            <Link to="/registro" className="text-sm text-blue-600 hover:underline font-semibold">
              Regístrate aquí
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;