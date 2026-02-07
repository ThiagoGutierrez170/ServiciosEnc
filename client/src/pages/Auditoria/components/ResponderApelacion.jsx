import { useState } from 'react';
import { auditService } from '../../../utils/Services/audit.service.js';
import Swal from 'sweetalert2';
import { X, CheckCircle, XCircle, AlertTriangle, User } from 'lucide-react';

const ResponderApelacion = ({ apelacion, onClose, onSuccess }) => {
    const [comentario, setComentario] = useState('');
    const [loading, setLoading] = useState(false);

    const handleResolucion = async (decision) => {
        if (!comentario.trim()) {
            return Swal.fire('Atención', 'Debes escribir un comentario justificando tu decisión.', 'warning');
        }

        const confirmText = decision === 'aceptada' 
            ? 'Esto desbloqueará al usuario y perdonará sus banderas recientes.' 
            : 'El usuario permanecerá bloqueado.';

        const result = await Swal.fire({
            title: `¿Estás seguro de ${decision === 'aceptada' ? 'ACEPTAR' : 'RECHAZAR'}?`,
            text: confirmText,
            icon: decision === 'aceptada' ? 'question' : 'warning',
            showCancelButton: true,
            confirmButtonColor: decision === 'aceptada' ? '#10B981' : '#EF4444',
            confirmButtonText: `Sí, ${decision}`,
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            setLoading(true);
            try {
                await auditService.respondApelacion(
                    apelacion.usuario._id, 
                    apelacion.apelacionId, 
                    {
                        nuevoEstado: decision,
                        comentarioAdmin: comentario
                    }
                );

                await Swal.fire(
                    'Procesado', 
                    `La apelación ha sido ${decision} correctamente.`, 
                    'success'
                );
                onSuccess();

            } catch (error) {
                console.error(error);
                Swal.fire('Error', error.response?.data?.message || 'No se pudo procesar la solicitud.', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up flex flex-col max-h-[90vh]">
                <div className="bg-gray-800 p-4 flex justify-between items-center text-white">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        Resolución de Apelación
                    </h2>
                    <button onClick={onClose} className="hover:bg-gray-700 p-1 rounded-full transition">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    
                    {/* Información del usuario */}
                    <div className="flex items-start gap-4 mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                            <User size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">{apelacion.usuario.nombre} {apelacion.usuario.apellido}</h3>
                            <p className="text-sm text-gray-500">{apelacion.usuario.email}</p>
                            <p className="text-xs text-gray-400 mt-1">Estado actual: {apelacion.usuario.estado}</p>
                        </div>
                    </div>

                    {/* Motivo del usuario */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Argumento del Usuario:
                        </label>
                        <div className="bg-orange-50 border-l-4 border-orange-400 p-4 text-gray-700 text-sm italic rounded-r-lg">
                            "{apelacion.motivo}"
                        </div>
                        <p className="text-xs text-gray-400 text-right mt-1">
                            Enviado el: {new Date(apelacion.fecha).toLocaleString()}
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Comentario de Resolución (Obligatorio):
                        </label>
                        <textarea
                            value={comentario}
                            onChange={(e) => setComentario(e.target.value)}
                            placeholder="Escribe el motivo de aceptación o rechazo..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[100px] resize-none"
                        ></textarea>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100 flex gap-3 bg-gray-50">
                    <button 
                        onClick={() => handleResolucion('rechazada')}
                        disabled={loading}
                        className="flex-1 bg-red-100 text-red-700 hover:bg-red-200 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition disabled:opacity-50"
                    >
                        <XCircle size={20} /> Rechazar
                    </button>
                    
                    <button 
                        onClick={() => handleResolucion('aceptada')}
                        disabled={loading}
                        className="flex-1 bg-green-600 text-white hover:bg-green-700 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition disabled:opacity-50"
                    >
                        <CheckCircle size={20} /> Aceptar (Desbloquear)
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ResponderApelacion;