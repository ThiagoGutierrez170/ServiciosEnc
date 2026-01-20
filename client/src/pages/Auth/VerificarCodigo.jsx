import { useState } from 'react';
import { authService } from '../../utils/Services/auth.service';
import Swal from 'sweetalert2';

const VerificarCuentaModal = ({ email, onVerified, onChangeEmailClick }) => {
  const [codigo, setCodigo] = useState('');

  const handleVerificar = async () => {
    try {
      await authService.verificarCuenta(codigo);
      Swal.fire('¡Éxito!', 'Cuenta activada.', 'success');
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
      console.error(error);
      Swal.fire('Error', 'No se pudo reenviar.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 bg-transparent z-50 bg-opacity-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-sm text-center animate-fade-in-down">
        <h3 className="text-xl font-bold text-gray-800 mb-2">Verifica tu cuenta</h3>
        <p className="text-gray-600 mb-4 text-sm">
            Hemos enviado un código a:<br/> 
            <span className="font-semibold text-blue-600">{email}</span>
        </p>
        
        <input 
          type="text" 
          placeholder="Código de 6 dígitos" 
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          className="w-full text-center text-2xl tracking-widest p-2 border-2 border-gray-300 rounded mb-4 focus:border-green-500 focus:outline-none"
          maxLength={6}
        />
        
        <button 
            onClick={handleVerificar} 
            className="w-full bg-green-500 text-white py-2 rounded font-bold hover:bg-green-600 transition mb-4"
        >
            Verificar Cuenta
        </button>
        
        <div className="flex justify-center space-x-4 text-sm">
          <button onClick={handleReenviar} className="text-blue-500 hover:underline">
            Reenviar código
          </button>
          <span className="text-gray-300">|</span>
          <button onClick={onChangeEmailClick} className="text-gray-500 hover:underline">
            Cambiar email
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerificarCuentaModal;