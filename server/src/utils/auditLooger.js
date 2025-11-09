import { AuditLog } from '../models/AuditLog.model.js';

export const createLogEvent = async ({actorId, accion, entidad, objetoId, detalles}) => {
    try {
        await AuditLog.create({
            usu_id: actorId,
            accion: accion,
            entidad: entidad,
            objeto_id: objetoId,
            detalles: detalles,
        });
        console.log('Registro de auditoría creado exitosamente');
    } catch (error) {
        console.error('Error al crear el registro de auditoría:', error);
    }
};