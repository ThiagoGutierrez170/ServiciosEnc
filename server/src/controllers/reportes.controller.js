import { Reporte } from '../models/Reporte.model.js';
import { Servicios } from '../models/Servicio.model.js';
import { createLogEvent } from '../utils/auditLooger.js';
import { validarReportes, procesarSanciones } from '../utils/reportesLogic.js';


//crear reporte 
export const crearReporte = async (req, res) => {
    try {
        const reporterId = req.userId;
        const { servicioId, motivo } = req.body;

        const servicio = await Servicios.findById(servicioId).populate('profesionalId');

        if (!servicio) {
            return res.status(400).json({
                ok: false,
                message: 'Servicio no encontrado'
            });
        }

        let reportedId = null;

        const idCliente = servicio.usuarioId.toString();

        const idProfesionalUsuario = servicio.profesionalId?.usuarioId
            ? servicio.profesionalId.usuarioId.toString()
            : null;
        
        if (reporterId === idCliente) {
            if (!idProfesionalUsuario) throw new Error('El profesional no tiene un usuario asociado.');
            
            //si el reportente es el cliente, y el profesional tiene un usuario asociado, se reporta al usuario del profesional
            reportedId = idProfesionalUsuario;
        } else if (reporterId === idProfesionalUsuario) {
            //si el reportente es el profesional, se reporta al usuario/cliente
            reportedId = idCliente;
        } else {
            return res.status(403).json({
                ok: false,
                message: 'No tienes permisos para reportar a este usuario.'
            });
        }

        if (reporterId === reportedId) {
            return res.status(400).json({
                ok: false,
                message: 'No puedes reportarte a ti mismo.'
            });
        }

        await validarReportes(reporterId, reportedId, servicioId);

        const nuevoReporte = new Reporte({
            usuarioReporterId: reporterId,
            usuarioReportedId: reportedId,
            servicioId: servicioId,
            motivo: motivo,
        });

        await nuevoReporte.save();

        const rerultadoSancion = await procesarSanciones(reportedId);

        await createLogEvent({
            actorId: reporterId,
            accion: 'CREACION',
            entidad: 'Reporte',
            objetoId: nuevoReporte._id,
            detalles: `Reporte creado por ${reporterId}. Servicio: ${servicioId}. Motivo: ${motivo}`,
            datos: {
                usuarioReportedId: reportedId,
                resultadoSancion: rerultadoSancion,
            }
        });

        res.status(201).json({
            ok: true,
            message: 'Reporte creado exitosamente',
        });
    } catch (error) {
        if (error.message.includes('Ya has realizado') || error.message.includes('48 horas')) {
            console.log('Validación fallida:', error.message); 
            
            return res.status(400).json({
                ok: false,
                message: error.message
            });
        }
        console.error('Error CRÍTICO al crear el reporte:', error); 
        
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor.'
        });
    }
};

// obtener reportes para el administrador
export const obtenerReportes = async (req, res) => {
    try {
        const {
            estado,
            servicioId,
            usuarioReporterId,
            usuarioReportedId,
        } = req.query;

        const filtro = {};

        if (estado) filtro.estado = estado;
        if (servicioId) filtro.servicioId = servicioId;
        if (usuarioReporterId) filtro.usuarioReporterId = usuarioReporterId;
        if (usuarioReportedId) filtro.usuarioReportedId = usuarioReportedId;

        const reportes = await Reporte.find(filtro)
            .populate('usuarioReporterId', 'nombre apellido email rol')
            .populate('usuarioReportedId', 'nombre apellido email rol')
            .populate('servicioId', 'descripcion fechaHoraServicio')
            .sort({ createdAt: -1 });

        res.status(200).json({
            ok: true,
            message: 'Reportes obtenidos exitosamente',
            total: reportes.length,
            filtrosAplicados: filtro,
            data: {
                reportes,
            }
        });
        
    } catch (error) {
        console.error('Error al obtener los reportes:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener los reportes.'
        });
    }
};

export const obtenerReportePorId = async (req, res) => {
    try {
        const { idReporte } = req.params;

        const reporte = await Reporte.findById(idReporte)
            .populate('usuarioReporterId', 'nombre apellido email rol')
            .populate('usuarioReportedId', 'nombre apellido email rol')
            .populate('servicioId', 'descripcion fechaHoraServicio');

        if (!reporte) {
            return res.status(404).json({
                ok: false,
                message: 'Reporte no encontrado'
            });
        }

        res.status(200).json({
            ok: true,
            message: 'Reporte obtenido exitosamente',
            data: {
                reporte
            }
        });
    } catch (error) {
        console.error('Error al obtener el reporte:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener el reporte.'
        });
    }
};
