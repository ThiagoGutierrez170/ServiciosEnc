import { AuditLog } from '../models/AuditLog.model.js';

export const getAuditLogs = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { actorId, accion, entidad, fechaInicio, fechaFin, search} = req.query;

    const query = {};

    if (actorId) {
        query.usu_id = actorId;
    }
    if (accion) {
        query.accion = accion;
    }
    if (entidad) {
        query.entidad = entidad;
    }

    if (fechaInicio || fechaFin) {
        query.createdAt = {};
        if (fechaInicio) {
            query.createdAt.$gte = new Date(fechaInicio); // Desde esta fecha
        }
        if (fechaFin) {
            const endOfDay = new Date(fechaFin);
            endOfDay.setHours(23, 59, 59, 999);
            query.createdAt.$lte = endOfDay; // Hasta esta fecha
        }
    }

    if (search) {
        const regex = new RegExp(search, 'i');
        query.detalles = regex;
    }

    try {
        const logs = await AuditLog.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('usu_id', 'nombre email')
            .exec();

        const totalLogs = await AuditLog.countDocuments(query);
        const totalPages = Math.ceil(totalLogs / limit);

        return res.status(200).json({
            ok: true,
            message: 'Logs obtenidos exitosamente',
            data: {
                logs: logs,
                pagination: {
                    totalLogs,
                    currentPage: page,
                    totalPages,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Error al obtener los logs:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener los logs.'
        });
    }
};

        

