import { useState } from 'react';
import Swal from 'sweetalert2';
import { Flag } from 'lucide-react';
import serviciosService from '../../../utils/Services/servicios.service';
import { reporteSchema } from '../../../schemas/reporte.schema.js'; 

const ReportarUsuario = ({ servicioId, className = "" }) => {
    const [loading, setLoading] = useState(false);

    const MOTIVOS = [
        "Comportamiento inapropiado o grosero",
        "Incumplimiento del servicio acordado",
        "Ausencia sin aviso previo",
        "Intento de fraude o cobro indebido",
        "Perfil falso o engañoso",
        "Falsificación de datos",
        "Especifique:" 
    ];

    const handleReportClick = async () => {
        // opciones de motivos predeterminadas para reportar
        const opcionesHTML = MOTIVOS.map((motivo, index) => `
            <div style="display: flex; align-items: center; margin-bottom: 8px; text-align: left;">
                <input type="radio" id="motivo-${index}" name="motivo-radio" value="${motivo}" style="margin-right: 10px; cursor: pointer;">
                <label for="motivo-${index}" style="cursor: pointer; font-size: 14px; color: #374151;">${motivo}</label>
            </div>
        `).join('');

        const { isDismissed, value: motivoValidado } = await Swal.fire({
            title: 'Reportar Usuario',
            html: `
                <div style="text-align: left; font-size: 14px; color: #6b7280; margin-bottom: 10px;">
                    Selecciona el motivo principal:
                </div>
                <div style="margin-bottom: 15px;">
                    ${opcionesHTML}
                </div>
                <div style="text-align: left; font-size: 14px; color: #6b7280; margin-bottom: 5px;">
                    Detalles del reporte si marcas "Especifique":
                </div>
                <textarea 
                    id="swal-input-description" 
                    class="swal2-textarea" 
                    placeholder="Describe detalladamente el problema..." 
                    style="margin: 0; width: 100%; box-sizing: border-box; font-size: 14px;"
                    rows="3"
                    disabled
                ></textarea>
            `,
            footer: '<span class="text-xs text-gray-500">El abuso de reportes puede ser sancionado.</span>',
            showCancelButton: true,
            confirmButtonText: 'Enviar Reporte',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#9ca3af',
            showLoaderOnConfirm: true,
            
            didOpen: () => {
                const radios = document.getElementsByName('motivo-radio');
                const textarea = document.getElementById('swal-input-description');

                radios.forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        if (e.target.value === 'Especifique:') {
                            textarea.disabled = false;
                            textarea.focus();
                        } else {
                            textarea.disabled = true;
                            textarea.value = ''; 
                        }
                    });
                });
            },

            preConfirm: () => {
                const radios = document.getElementsByName('motivo-radio');
                let selectedMotivo = null;
                
                for (const radio of radios) {
                    if (radio.checked) {
                        selectedMotivo = radio.value;
                        break;
                    }
                }

                const descripcion = document.getElementById('swal-input-description').value.trim();

                if (!selectedMotivo) {
                    Swal.showValidationMessage('Debes seleccionar un motivo.');
                    return false;
                }

                let motivoFinal = selectedMotivo;

                if (selectedMotivo === 'Especifique:') {
                    if (!descripcion) {
                        Swal.showValidationMessage('Al seleccionar "Especifique", debes escribir los detalles.');
                        return false;
                    }
                    motivoFinal = `${selectedMotivo} ${descripcion}`;
                }

                const datosAValidar = {
                    servicioId: servicioId,
                    motivo: motivoFinal
                };

                const resultado = reporteSchema.safeParse(datosAValidar);

                if (!resultado.success) {
                    const errorMensaje = resultado.error.errors[0].message;
                    Swal.showValidationMessage(errorMensaje);
                    return false;
                }

                return motivoFinal;
            },
            allowOutsideClick: () => !Swal.isLoading()
        });

        if (isDismissed || !motivoValidado) return;

        try {
            setLoading(true);
            
            await serviciosService.reportarServicio({
                servicioId: servicioId,
                motivo: motivoValidado
            });

            await Swal.fire({
                icon: 'success',
                title: 'Reporte Enviado',
                text: 'El reporte ha sido creado y será revisado por administración.',
                confirmButtonColor: '#3b82f6'
            });

        } catch (error) {
            console.error(error);
            const errorMsg = error.response?.data?.message || 'Error al procesar el reporte';
            
            await Swal.fire({
                icon: 'error',
                title: 'No se pudo reportar',
                text: errorMsg,
                confirmButtonColor: '#ef4444'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleReportClick}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200 ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
            title="Reportar comportamiento indebido"
        >
            {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
            ) : (
                <Flag size={16} />
            )}
            {loading ? 'Enviando...' : 'Reportar'}
        </button>
    );
};

export default ReportarUsuario;