import { Profesional } from '../models/Profesional.model.js';
import { Valoraciones } from '../models/Valoracion.model.js';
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

        if (servicio.valorado) {
             return res.status(403).json({ 
                ok: false, 
                message: 'Ya has valorado este servicio.' 
            });
        }

        const nuevaValoracion = new Valoraciones({
            usuarioId: userId,
            profesionalId: profesional._id,
            servicioId: servicioId,
            calificacion: Number(calificacion),
            comentario: comentario
        });

        await nuevaValoracion.save();

        servicio.valorado = true;
        await servicio.save();

        const totalActual = profesional.valoracionesTotales || 0;
        const promedioActual = profesional.valoracionPromedio || 0;
        const nuevaCalificacionVal = Number(calificacion);

        const nuevoPromedio = ((promedioActual * totalActual) + nuevaCalificacionVal) / (totalActual + 1);

        profesional.valoracionesTotales = totalActual + 1;
        profesional.valoracionPromedio = parseFloat(nuevoPromedio.toFixed(1)); // Redondeo a 1 decimal

        await profesional.save();

        await createLogEvent({
            actorId: userId,
            accion: 'CREACION',
            entidad: 'valoracion',
            objetoId: nuevaValoracion._id,
            detalles: `Nueva valoración de ${calificacion} estrellas para el profesional ${profesional._id}`,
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

export const obtenerValoraciones = async (req, res) => {
    try {
        const profesionalId = req.params.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const skip = (page - 1) * limit;

        const profesional = await Profesional.findById(profesionalId).select('_id');
        
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Profesional no encontrado'
            });
        }

        const [valoraciones, total] = await Promise.all([
            Valoraciones.find({ profesionalId: profesionalId })
                .populate('usuarioId', 'nombre apellido') // Traer datos del autor
                .sort({ createdAt: -1 }) // Ordenar por fecha descendente
                .skip(skip)
                .limit(limit),
            
            Valoraciones.countDocuments({ profesionalId: profesionalId })
        ]);

        const totalPages = Math.ceil(total / limit);



        res.status(200).json({
            ok: true,
            message: 'Valoraciones obtenidas exitosamente',
            data: {
                valoraciones,
                total,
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
