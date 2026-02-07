import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { crearValoracionSchema } from '../../../schemas/valoraciones.schema'; 
import serviciosService from '../../../utils/Services/servicios.service';
import Swal from 'sweetalert2';
import { X, Star, MessageSquare, Send, AlertCircle } from 'lucide-react';

const Valorar = ({ servicioId, onClose, onSuccess }) => {
    const [hover, setHover] = useState(0);

    const { 
        register, 
        handleSubmit, 
        setValue, 
        watch, 
        formState: { errors, isSubmitting } 
    } = useForm({
        resolver: zodResolver(crearValoracionSchema),
        defaultValues: {
            servicioId: servicioId,
            calificacion: 0,
            comentario: ''
        }
    });

    const rating = watch('calificacion');
    const comentarioValue = watch('comentario');

    const onSubmit = async (data) => {
        try {
            const payload = {
                ...data,
                comentario: data.comentario ? data.comentario.trim() : undefined
            };

            await serviciosService.valorarServicio(payload);

            const Toast = Swal.mixin({
                toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, timerProgressBar: true
            });
            Toast.fire({ icon: 'success', title: '¡Gracias por tu valoración!' });

            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'No se pudo enviar la valoración'
            });
        }
    };

    const getRatingLabel = (r) => {
        switch(r) {
            case 1: return 'Muy Malo';
            case 2: return 'Malo';
            case 3: return 'Regular';
            case 4: return 'Bueno';
            case 5: return 'Excelente';
            default: return 'Selecciona una calificación';
        }
    };

    const ratingColor = rating <= 2 ? 'text-red-500' : rating === 3 ? 'text-yellow-500' : 'text-green-600';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up transform transition-all scale-100">
                
                <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-4 flex justify-between items-center text-white shadow-md">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <Star className="fill-current" size={22} /> Calificar Servicio
                    </h2>
                    <button onClick={onClose} type="button" className="hover:bg-white/20 p-1 rounded-full transition duration-200">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                    
                    <div className="flex flex-col items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <div className="flex justify-center gap-2 mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button" 
                                    className="transition-transform hover:scale-110 focus:outline-none"
                                    onClick={() => {
                                        setValue('calificacion', star, { shouldValidate: true });
                                    }}
                                    onMouseEnter={() => setHover(star)}
                                    onMouseLeave={() => setHover(0)}
                                >
                                    <Star 
                                        size={42} 
                                        strokeWidth={1.5}
                                        className={`transition-colors duration-200 ${
                                            star <= (hover || rating) 
                                                ? 'text-yellow-400 fill-yellow-400 drop-shadow-sm' 
                                                : 'text-gray-300 fill-transparent'
                                        }`} 
                                    />
                                </button>
                            ))}
                        </div>
                        <p className={`text-sm font-bold transition-colors h-5 ${rating > 0 ? ratingColor : 'text-gray-400'}`}>
                            {getRatingLabel(hover || rating)}
                        </p>
                        
                        {errors.calificacion && (
                            <span className="text-xs text-red-500 mt-2 font-medium animate-pulse">
                                {errors.calificacion.message}
                            </span>
                        )}
                    </div>

                    {/* comentario */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                            <MessageSquare size={16} className="text-gray-500"/> Tu opinión
                            {/* logica visual condicional */}
                            {rating > 0 && rating <= 2 && <span className="text-red-500 text-xs font-bold ml-1">* Obligatorio</span>}
                            {rating >= 3 && <span className="text-gray-400 text-xs font-normal ml-1">(Opcional)</span>}
                        </label>
                        
                        <div className="relative">
                            <textarea
                                {...register('comentario')}
                                rows="4"
                                className={`w-full p-3 border rounded-lg focus:outline-none transition-all resize-none text-sm bg-white
                                    ${errors.comentario ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300 focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400'}`}
                                placeholder={rating <= 2 ? "Por favor, cuéntanos qué salió mal..." : "¿Qué fue lo que más te gustó? (Opcional)"}
                            ></textarea>
                            
                            <div className={`absolute bottom-2 right-2 text-xs font-medium transition-colors ${comentarioValue?.length > 500 ? 'text-red-500' : 'text-gray-400'}`}>
                                {comentarioValue?.length || 0}/500
                            </div>
                        </div>

                        {/* error de validación de comentario */}
                        {errors.comentario && (
                            <div className="flex items-center gap-1 mt-2 text-xs text-red-500 font-medium animate-pulse">
                                <AlertCircle size={12} /> <span>{errors.comentario.message}</span>
                            </div>
                        )}
                    </div>

                    <div className="pt-2 flex justify-end gap-3 border-t border-gray-100">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition font-medium border border-gray-200"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            disabled={isSubmitting} 
                            className="px-6 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-lg flex items-center gap-2 transition font-bold shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                        >
                            {isSubmitting ? 'Enviando...' : <><Send size={18} /> Enviar</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Valorar;