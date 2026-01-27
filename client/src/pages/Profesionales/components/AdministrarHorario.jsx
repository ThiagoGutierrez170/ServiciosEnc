import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { profesionalesService } from '../../../utils/Services/profesionales.service';
import { X, Plus, Trash2, Clock, Calendar, Save } from 'lucide-react';

const DIAS = [
    { id: 1, label: 'Lun' },
    { id: 2, label: 'Mar' },
    { id: 3, label: 'Mié' },
    { id: 4, label: 'Jue' },
    { id: 5, label: 'Vie' },
    { id: 6, label: 'Sáb' },
    { id: 0, label: 'Dom' },
];

const AdministrarHorario = ({ horariosActuales, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    
    const [diasSeleccionados, setDiasSeleccionados] = useState([]);
    const [estado, setEstado] = useState('Abierto');
    const [intervalos, setIntervalos] = useState([{ apertura: '08:00', cierre: '18:00' }]);

    useEffect(() => {
        if (diasSeleccionados.length === 1 && horariosActuales) {
            const diaId = diasSeleccionados[0];
            const horarioDia = horariosActuales.find(h => h.dia === diaId);

            if (horarioDia) {
                setEstado(horarioDia.estado);
                
                if (horarioDia.estado === 'Abierto' && horarioDia.intervalos.length > 0) {
                    const intervalosLimpios = horarioDia.intervalos.map(int => ({
                        apertura: int.apertura,
                        cierre: int.cierre
                    }));
                    setIntervalos(intervalosLimpios);
                } else {
                    setIntervalos([{ apertura: '08:00', cierre: '18:00' }]);
                }
            }
        }
    }, [diasSeleccionados, horariosActuales]);

    const toggleDia = (diaId) => {
        if (diasSeleccionados.includes(diaId)) {
            setDiasSeleccionados(prev => prev.filter(d => d !== diaId));
        } else {
            setDiasSeleccionados(prev => [...prev, diaId]);
        }
    };

    const handleAddIntervalo = () => {
        setIntervalos([...intervalos, { apertura: '', cierre: '' }]);
    };

    const handleRemoveIntervalo = (index) => {
        const nuevos = [...intervalos];
        nuevos.splice(index, 1);
        setIntervalos(nuevos);
    };

    const handleChangeIntervalo = (index, field, value) => {
        const nuevos = [...intervalos];
        nuevos[index][field] = value;
        setIntervalos(nuevos);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (diasSeleccionados.length === 0) {
            return Swal.fire('Error', 'Debes seleccionar al menos un día para modificar.', 'warning');
        }

        if (estado === 'Abierto') {
            if (intervalos.length === 0) {
                return Swal.fire('Error', 'Si está abierto, debes agregar al menos un horario.', 'warning');
            }
            // Validar que inicio sea antes que el cierre
            for (let int of intervalos) {
                if (!int.apertura || !int.cierre) {
                    return Swal.fire('Error', 'Completa todos los campos de hora.', 'warning');
                }
                if (int.apertura >= int.cierre) {
                    return Swal.fire('Error', 'La hora de apertura debe ser anterior al cierre.', 'warning');
                }
            }
        }

        setLoading(true);
        try {
            const payload = {
                dias: diasSeleccionados,
                estado: estado,
                intervalos: estado === 'Abierto' ? intervalos : []
            };

            await profesionalesService.administrarHorarios(payload);

            await Swal.fire({
                title: 'Horarios Actualizados',
                text: 'Los cambios se han aplicado correctamente.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });

            onSuccess();
            onClose(); // Cerrar el modal

        } catch (error) {
            console.error(error);
            Swal.fire('Error', error.response?.data?.message || 'No se pudieron guardar los horarios', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up">
                
                <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <Calendar size={20} /> Administrar Horarios
                    </h2>
                    <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded-full transition">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    
                    {/* Selección de días */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            1. Selecciona los días a modificar:
                        </label>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {DIAS.map((dia) => (
                                <button
                                    key={dia.id}
                                    onClick={() => toggleDia(dia.id)}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition
                                        ${diasSeleccionados.includes(dia.id) 
                                            ? 'bg-blue-600 text-white shadow-md scale-110' 
                                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                        }`}
                                >
                                    {dia.label}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-gray-400 text-center mt-2">
                            Se aplicará la misma configuración a todos los días marcados.
                        </p>
                    </div>

                    <hr />

                    {/* estado de los días */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            2. Estado para esos días:
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setEstado('Abierto')}
                                className={`py-2 rounded-lg font-medium border transition
                                    ${estado === 'Abierto' 
                                        ? 'bg-green-50 border-green-500 text-green-700 ring-1 ring-green-500' 
                                        : 'bg-white border-gray-300 text-gray-600'}`}
                            >
                                Abierto
                            </button>
                            <button
                                type="button"
                                onClick={() => setEstado('Cerrado')}
                                className={`py-2 rounded-lg font-medium border transition
                                    ${estado === 'Cerrado' 
                                        ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500' 
                                        : 'bg-white border-gray-300 text-gray-600'}`}
                            >
                                Cerrado
                            </button>
                        </div>
                    </div>

                    {/* intervalso de horarios (solo si está abierto) */}
                    {estado === 'Abierto' && (
                        <div className="animate-fade-in">
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    3. Horas de Atención:
                                </label>
                                <button 
                                    onClick={handleAddIntervalo}
                                    className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 flex items-center gap-1 font-medium"
                                >
                                    <Plus size={14} /> Agregar Turno
                                </button>
                            </div>

                            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                                {intervalos.map((intervalo, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <div className="relative flex-1">
                                            <input
                                                type="time"
                                                value={intervalo.apertura}
                                                onChange={(e) => handleChangeIntervalo(index, 'apertura', e.target.value)}
                                                className="w-full pl-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                                            />
                                            <Clock size={14} className="absolute left-2.5 top-3 text-gray-400" />
                                        </div>
                                        <span className="text-gray-400 text-sm">a</span>
                                        <div className="relative flex-1">
                                            <input
                                                type="time"
                                                value={intervalo.cierre}
                                                onChange={(e) => handleChangeIntervalo(index, 'cierre', e.target.value)}
                                                className="w-full pl-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                                            />
                                            <Clock size={14} className="absolute left-2.5 top-3 text-gray-400" />
                                        </div>
                                        {intervalos.length > 1 && (
                                            <button 
                                                onClick={() => handleRemoveIntervalo(index)}
                                                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg shadow-md transition flex justify-center items-center gap-2 disabled:opacity-70"
                        >
                            {loading ? 'Guardando...' : (
                                <>
                                    <Save size={18} /> Guardar Horarios
                                </>
                            )}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AdministrarHorario;