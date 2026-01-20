import { useState } from 'react';
import { authService } from '../../utils/Services/auth.service';
import Swal from 'sweetalert2';

const CambiarEmailModal = ({ currentEmail, onEmailUpdated, onCancel }) => {
  const [nuevoEmail, setNuevoEmail] = useState(currentEmail);

  const handleUpdate = async () => {
    try {
      await authService.actualizarEmail(nuevoEmail);
      Swal.fire('Actualizado', 'Se envió un código al nuevo correo.', 'success');
      onEmailUpdated(nuevoEmail); 
    } catch (error) {
      Swal.fire('Error', error.response?.data?.message || 'Error al actualizar', 'error');
    }
  };

  return (
    <div className="fixed inset-0 bg-transparent z-50 bg-opacity-50 flex justify-center items-center  p-4">
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">Corregir Correo</h3>
        
        <input 
          type="email" 
          value={nuevoEmail}
          onChange={(e) => setNuevoEmail(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded mb-4 focus:border-blue-500 focus:outline-none"
        />
        
        <div className="flex gap-2">
          <button 
            onClick={handleUpdate} 
            className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
          >
            Actualizar
          </button>
          <button 
            onClick={onCancel} 
            className="flex-1 bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300 transition"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default CambiarEmailModal;