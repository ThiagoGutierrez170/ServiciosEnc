import { useState, useRef } from 'react';
import { usuariosService } from '../../utils/Services/usuarios.service.js';
import Swal from 'sweetalert2';
import { X, Upload, Image as ImageIcon, CheckCircle, Trash2 } from 'lucide-react';

const SubirFotoPerfil = ({ onClose, onSuccess, currentFoto }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            Swal.fire('Error', 'Por favor selecciona un archivo de imagen válido', 'error');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            Swal.fire('Error', 'La imagen es demasiado pesada (Máx 5MB)', 'error');
            return;
        }

        setSelectedFile(file);
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
    };

    const handleUpload = async () => {
        if (!selectedFile) return;
        setLoading(true);
        try {
            await usuariosService.subirFoto(selectedFile);
            Swal.fire({
                icon: 'success', title: 'Foto actualizada',
                toast: true, position: 'top-end', showConfirmButton: false, timer: 3000
            });
            onSuccess();
            onClose();
        } catch (error) {
            Swal.fire('Error', error.response?.data?.message || 'Error al subir', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Eliminar foto actual
    const handleDelete = async () => {
        const result = await Swal.fire({
            title: '¿Quitar foto?',
            text: "Volverás a tener el avatar por defecto.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, quitar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            setLoading(true);
            try {
                await usuariosService.eliminarFoto();
                Swal.fire({
                    icon: 'success', title: 'Foto eliminada',
                    toast: true, position: 'top-end', showConfirmButton: false, timer: 3000
                });
                onSuccess();
                onClose();
            } catch (error) {
                Swal.fire('Error', error.response?.data?.message || 'No se pudo eliminar', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current.click();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up">
                
                <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <ImageIcon size={20} /> Foto de Perfil
                    </h2>
                    <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded-full transition">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 flex flex-col items-center gap-6">
                    
                    <div 
                        onClick={!loading ? triggerFileInput : undefined}
                        className={`relative w-48 h-48 rounded-full border-4 border-dashed flex items-center justify-center cursor-pointer overflow-hidden group transition-all
                            ${previewUrl ? 'border-blue-500' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'}`}
                    >
                        {previewUrl ? (
                            <img src={previewUrl} alt="Vista previa" className="w-full h-full object-cover" />
                        ) : currentFoto ? (
                            <img src={currentFoto} alt="Actual" className="w-full h-full object-cover opacity-50" />
                        ) : (
                            <div className="text-center text-gray-400 p-4">
                                <Upload size={40} className="mx-auto mb-2" />
                                <span className="text-sm font-medium">Toca para subir</span>
                            </div>
                        )}
                        
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" disabled={loading} />
                    </div>

                    <div className="w-full flex gap-2">

                        {selectedFile ? (
                            <button 
                                onClick={handleUpload} 
                                disabled={loading}
                                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2 transition"
                            >
                                {loading ? 'Procesando...' : <><CheckCircle size={18} /> Guardar</>}
                            </button>
                        ) : (
                            // Botón Eliminar (Solo si el usuario ya tiene una foto guardada)
                            currentFoto && (
                                <button 
                                    onClick={handleDelete} 
                                    disabled={loading}
                                    className="flex-1 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg flex items-center justify-center gap-2 transition"
                                >
                                    <Trash2 size={18} /> Quitar Foto
                                </button>
                            )
                        )}
                        
                        <button onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition" disabled={loading}>
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubirFotoPerfil;