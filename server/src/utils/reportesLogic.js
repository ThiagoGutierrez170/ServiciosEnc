import { Reporte } from '../models/Reporte.model.js';
import { Usuario } from '../models/Usuario.model.js';
import { Profesional } from '../models/Profesional.model.js';
import { createLogEvent } from './auditLooger.js';

export const validarReportes = async (reporterId, reportedId, servicioId) => {
    //validar si el reportante ya realizo un reporte a este servicio
    const reportesExistentes = await Reporte.findOne({
        usuarioReporterId: reporterId,
        servicioId: servicioId
    });

    if (reportesExistentes) {
        throw new Error('Ya has realizado un reporte para este servicio');
    }

    //validar si el reportente ya realizo un reporte a este usuario, en un periodo de 48 horas
    const reportDelay = new Date();
    reportDelay.setHours(reportDelay.getHours() - 48);

    const reporteReciente = await Reporte.findOne({
        usuarioReporterId: reporterId,
        usuarioReportedId: reportedId,
        createdAt: { $gte: reportDelay }
    });

    if (reporteReciente) {
        throw new Error('Debes esperar 48 horas para volver a reportar a este usuario.');
    }

    return true;
}

export const procesarSanciones = async (reportedId) => {
    const usuario = await Usuario.findById(reportedId);
    if (!usuario) return;

    if (usuario.estado === 'bloqueado_permanente') {
        return null;
    }

    const ultimos7Dias = new Date();
    ultimos7Dias.setDate(ultimos7Dias.getDate() - 7);

    const reportesPendientes = await Reporte.find({
        usuarioReportedId: reportedId,
        estado: "pendiente",
        createdAt: { $gte: ultimos7Dias }
    }).sort({ createdAt: 1 });

    if (reportesPendientes.length < 3) {
        return { 
            tipo: 'conteo', 
            mensaje: `Reporte recibido (${reportesPendientes.length}/3)` 
        };
    };
    
    //marcar los 3 reportes como procesados
    const reportesRevicion = reportesPendientes.slice(0, 3);
    const ids = reportesRevicion.map(reporte => reporte._id);

    await Reporte.updateMany(
        { _id: { $in: ids } }, 
        { estado: 'procesado' }
    );

    //crear la bandera y el bloqueo temporal
    usuario.banderas.push({
        motivo: 'Sistema: Acumulación de 3 reportes',
    });

    const fechaExpiracion = new Date();
    fechaExpiracion.setDate(fechaExpiracion.getDate() + 1); //bloqueo de 1 día

    usuario.estado = 'bloqueado_temporal';
    usuario.fechaDesbloqueo = fechaExpiracion;

    //se guarda el bloqueo, la nueva bandera y la fecha de desbloqueo
    await usuario.save();

    //se desactiva el profesional
    await Profesional.findOneAndUpdate(
        { usuarioId: reportedId },
        { estado: 'inactivo' }
    );

    const ultimos30Dias = new Date();
    ultimos30Dias.setDate(ultimos30Dias.getDate() - 30);

    //filtro de banderas creadas en los últimos 7 días y 30 días
    const banderasSemana = usuario.banderas.filter(bandera => bandera.createdAt >= ultimos7Dias);
    const banderasMes = usuario.banderas.filter(bandera => bandera.createdAt >= ultimos30Dias);

    //condicion si tiene 3 banderas en 7 días
    if (banderasSemana.length >= 3) {
        usuario.estado = 'bloqueado_permanente';
        usuario.fechaDesbloqueo = null;

        const estadoAnterior = usuario.estado;

        await usuario.save();

        await createLogEvent({
            actorId: usuario._id,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: 'Usuario bloqueado permanentemente por acumulación de 3 reportes en 7 días',
            datos: {
                estadoAnterior: estadoAnterior,
            }
        });

        return {
            tipo: 'permanente',
            motivo: 'Sistema: Acumulación de 3 reportes en 7 días'
        }
    }

    // si no tuvo banderas en los ultimos 7 dias, condicion si tiene 3 banderas en 30 días
    if (banderasMes.length >= 2) {
        usuario.estado = 'bloqueado_temporal';

        const fechaDesbloqueo = new Date();
        fechaDesbloqueo.setDate(fechaDesbloqueo.getDate() + 3); //bloqueo de 3 días

        usuario.fechaDesbloqueo = fechaDesbloqueo;

        const estadoAnterior = usuario.estado;

        await createLogEvent({
            actorId: usuario._id,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: 'Usuario bloqueado temporalmente por acumulación de 3 reportes en 30 días',
            datos: {
                estadoAnterior: estadoAnterior,
            }
        });

        await usuario.save();

        return {
            tipo: 'temporal',
            motivo: 'Sistema: Acumulación de 3 reportes en 30 días'
        };
    }

    return {
        tipo: 'advertencia',
        motivo: 'Sistema: Se ha generado una bandera de infracción, y se ha generado un bloqueo temporal de 24 horas'
    };
}

export const perdonarBanderasRecientes = (usuario) => {
    const hace30Dias = new Date();
    hace30Dias.setDate(hace30Dias.getDate() - 30);
    
    let contadorPerdonadas = 0;

    if (usuario.banderas && usuario.banderas.length > 0) {
        usuario.banderas.forEach(bandera => {
            // Si está activa y fue creada en los últimos 30 días
            if (bandera.estado === 'activa' && bandera.createdAt >= hace30Dias) {
                bandera.estado = 'perdonada';
                contadorPerdonadas++;
            }
        });
    }
    
    return contadorPerdonadas; // Retorna cuántas se perdonaron para el log
};