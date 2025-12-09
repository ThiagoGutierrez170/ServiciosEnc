import { Profesional } from '../models/Profesional.model.js';
import { Servicios } from '../models/Servicio.model.js';
import { createLogEvent } from '../utils/auditLooger.js';




//crear valoracion a un profesional
export const crearValoracion = async (req, res) => {
    try {
        const userId = req.userId;
        const { servicioId, calificacion, comentario } = req.body;

        if (calificacion <= 2 && (!comentario)) {
            return res.status(400).json({
                ok: false,
                message: 'El comentario es obligatorio para valoraciones de 2 estrellas o menos.'
            });
        }

        const servicio = await Servicios.findById(servicioId);
        if (!servicio) {
            return res.status(404).json({
                ok: false,
                message: 'Servicio no encontrado'
            });
        }

        const profesionalId = servicio.profesionalId;
        if (!profesionalId) {
            return res.status(404).json({
                ok: false,
                message: 'Servicio no tiene un profesional asociado'
            });
        }

        const profesional = await Profesional.findById(profesionalId);
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Profesional no encontrado'
            });
        }

        if (servicio.usuarioId.toString() !== userId) {
            return res.status(403).json({
                ok: false,
                message: 'No tienes permiso para valorar este servicio'
            });
        }

        if (servicio.estado !== 'finalizada') {
            return res.status(403).json({
                ok: false,
                message: 'Solo puedes valorar servicios que estén finalizados.'
            });
        }

        const valoracionHecha = profesional.valoraciones.some(v => v.servicioId.toString() === servicioId);
        if (valoracionHecha) {
            return res.status(403).json({
                ok: false,
                message: 'Ya has valorado este servicio.'
            });
        }

        profesional.valoraciones.push({
            usuarioId: userId,
            servicioId: servicioId,
            calificacion: Number(calificacion),
            comentario: comentario
        });

        const totalCalificaciones = profesional.valoraciones.length;
        const sumaCalificaciones = profesional.valoraciones.reduce((sum, v) => sum + v.calificacion, 0);

        profesional.valoracionPromedio = (sumaCalificaciones / totalCalificaciones).toFixed(1);
        profesional.valoracionesTotales = totalCalificaciones;

        await profesional.save();

        await createLogEvent({
            actorId: userId,
            accion: 'CREACION',
            entidad: 'valoracion',
            objetoId: profesionalId,
            detalles: `Nueva valoración de ${calificacion} estrellas para el profesional ${profesionalId}`,
            datos: {
                servicioId,
                calificacion,
            }
        });

        return res.status(201).json({
            ok: true,
            message: 'Valoración creada exitosamente',
        });
    } catch (error) {
        console.error('Error al crear la valoración:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al crear la valoración.'
        });
    }
};

/*
export const obtenerValoraciones = async (req, res) => {
    try {
        const profesionalId = req.params.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;

        const profesional = await Profesional.findById(profesionalId)
            .select('valoraciones')
            .populate({
                path: 'valoraciones.usuarioId',
                select: 'nombre apellido'
            })
            
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Profesional no encontrado'
            });
        }

        const valoracionesOrdenadas = profesional.valoraciones.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;

        const resultadosPagina = valoracionesOrdenadas.slice(startIndex, endIndex);
        const totalPages = Math.ceil(valoracionesOrdenadas.length / limit);

        res.status(200).json({
            ok: true,
            message: 'Valoraciones obtenidas exitosamente',
            data: {
                valoraciones: resultadosPagina,
                total: valoracionesOrdenadas.length,
                totalPages,
                page,
                limit
            }
        });

    } catch (error) {
        console.error('Error al obtener las valoraciones:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener las valoraciones.'
        });
    }
};
*/