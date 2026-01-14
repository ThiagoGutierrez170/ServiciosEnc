import { AuditLog } from '../models/AuditLog.model.js';

export const createLogEvent = async ({actorId, accion, entidad, objetoId, datos={}, detalles=''}) => {
    try {
        await AuditLog.create({
            usu_id: actorId,
            accion: accion, //['CREACION', 'ACTUALIZACION', 'ELIMINACION', 'SEGURIDAD', 'ERROR']
            entidad: entidad,
            objeto_id: objetoId,
            detalles: detalles,
            datos: datos,
        });
        console.log('Registro de auditoría creado exitosamente');
    } catch (error) {
        console.error('Error al crear el registro de auditoría:', error);
    }
};