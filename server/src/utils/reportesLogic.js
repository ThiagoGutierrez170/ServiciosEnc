import { Reporte } from '../models/Reporte.model.js';
import { Usuario } from '../models/Usuario.model.js';
import { Profesional } from '../models/Profesional.model.js';
import { createLogEvent } from './auditLooger.js';
import { enviarCorreoVerificacion } from './emailService.js';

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
    if (!usuario || usuario.estado === 'bloqueado_permanente') return null;

    const ahora = new Date();
    const hace7Dias = new Date(ahora);
    hace7Dias.setDate(ahora.getDate() - 7);

    const hace30Dias = new Date(ahora);
    hace30Dias.setDate(ahora.getDate() - 30);

    //traer todos los reportes pendientes del usuario en los ultimos 30 dias
    const reportesPendientes = await Reporte.find({
        usuarioReportedId: reportedId,
        estado: "pendiente",
        createdAt: { $gte: hace30Dias }
    }).sort({ createdAt: 1 });

    const reportes7Dias = reportesPendientes.filter(r => r.createdAt >= hace7Dias);
    
    let motivoBandera = null;
    let reportesAProcesar = [];
    
    //revicion para creacion de banderas y bloqueos
    if (reportes7Dias.length >= 3) {
        motivoBandera = 'Sistema: Acumulación de 3 reportes en 7 días';
        reportesAProcesar = reportes7Dias.slice(0, 3);
    } else if (reportesPendientes.length >= 3) {
        motivoBandera = 'Sistema: Acumulación de 3 reportes en 30 días';
        reportesAProcesar = reportesPendientes.slice(0, 3);
    }

    //si no hay suficientes reportes pendientes, se devuelve el conteo de reportes pendientes para auditoria
    if (!motivoBandera) {
        return { 
            tipo: 'conteo', 
            mensaje: `Reporte recibido. Pendientes: ${reportesPendientes.length}/3` 
        };
    }

    //marcar los 3 reportes como procesados
    const ids = reportesAProcesar.map(r => r._id);
    await Reporte.updateMany({ _id: { $in: ids } }, { estado: 'procesado' });

    const banderasActivas7Dias = usuario.banderas.filter(b => 
        b.estado === 'activa' && b.createdAt >= hace7Dias
    ).length;

    const estadoAnterior = usuario.estado;

    usuario.banderas.push({
        motivo: motivoBandera,
        estado: 'activa'
    });

    let resultadoSancion = {};

    //logica de bloqueos permanentes y temporales
    //primero revicion si hay 2 banderas activas en 7 días
    if (banderasActivas7Dias >= 1) {
        usuario.estado = 'bloqueado_permanente';
        usuario.fechaDesbloqueo = null;
        resultadoSancion = { 
            tipo: 'permanente', 
            motivo: 'Bloqueo permanente: 2 banderas activas en 7 días' 
        };

        await createLogEvent({
            actorId: reportedId, 
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: reportedId,
            detalles: `BLOQUEO PERMANENTE: El usuario alcanzó 2 banderas activas en 7 días.`,
            datos: { estadoAnterior, motivo: motivoBandera, totalBanderas: banderasActivas7Dias + 1 }
        });
    } else {//si no, continuar con la logica de bloqueos temporales
        const diasBloqueo = motivoBandera.includes('7 días') ? 2 : 1;
        const fechaExpiracion = new Date();
        fechaExpiracion.setDate(ahora.getDate() + diasBloqueo);

        usuario.estado = 'bloqueado_temporal';
        usuario.fechaDesbloqueo = fechaExpiracion;
        resultadoSancion = { 
            tipo: 'temporal', 
            motivo: `Bloqueo de ${diasBloqueo} día(s). por bandera.` 
        };

        await createLogEvent({
            actorId: reportedId,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: reportedId,
            detalles: `BLOQUEO TEMPORAL: Usuario bloqueado por ${diasBloqueo} día(s).`,
            datos: { estadoAnterior, fechaDesbloqueo: fechaExpiracion, motivo: motivoBandera }
        });
    }

    await usuario.save();

    //enviar notificacion de bloqueo al usuario sancionado
    if (resultadoSancion.tipo) {
        await enviarNotificacionBloqueo(
            usuario.email,
            usuario.nombre,
            resultadoSancion.tipo,
            resultadoSancion.motivo,
            usuario.fechaDesbloqueo
        );
    }

    //desactivar perfil profesional si el sancionado es uno estadoAnterior
    await Profesional.findOneAndUpdate(
        { usuarioId: reportedId },
        { estado: 'inactivo' }
    );
    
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