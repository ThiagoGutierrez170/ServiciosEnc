import { AuditLog } from '../models/AuditLog.model.js';
import { Usuario } from '../models/Usuario.model.js';
import { createLogEvent } from '../utils/auditLooger.js';
import { perdonarBanderasRecientes } from '../utils/reportesLogic.js';
import { enviarNotificacionBloqueo } from '../utils/emailService.js';

const enviarNotificacionApelacion = async (email, nombre, estado, motivo) => {
    // mensaje si la apelación fue aceptada
    if (estado === 'aceptada') {
        return enviarNotificacionBloqueo(email, nombre, 'desbloqueo', 'Tu apelación ha sido aceptada. Tu cuenta ha sido restaurada.', null);
    } else {
        // mendaje si la apelación fue rechazada
        return enviarNotificacionBloqueo(email, nombre, 'rechazo_apelacion', `Tu apelación ha sido rechazada. Motivo del administrador: ${motivo}`, null);
    }
};

export const getAuditLogs = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { actorId, accion, entidad, fechaInicio, fechaFin, search } = req.query;

    const query = {};

    if (actorId) query.usu_id = actorId;
    if (accion) query.accion = accion;
    if (entidad) query.entidad = entidad;

    if (fechaInicio || fechaFin) {
        query.createdAt = {};
        if (fechaInicio) query.createdAt.$gte = new Date(fechaInicio);
        if (fechaFin) {
            const endOfDay = new Date(fechaFin);
            endOfDay.setHours(23, 59, 59, 999);
            query.createdAt.$lte = endOfDay;
        }
    }

    if (search) {
        const regex = new RegExp(search, 'i');
        try {
            const usuariosEncontrados = await Usuario.find({
                $or: [{ nombre: regex }, { apellido: regex }, { email: regex }]
            }).select('_id');

            const idsUsuarios = usuariosEncontrados.map(u => u._id);

            query.$or = [
                { detalles: regex },
                { usu_id: { $in: idsUsuarios } }
            ];
        } catch (err) {
            console.error("Error buscando usuarios para log:", err);
            query.detalles = regex;
        }
    }

    try {
        const logs = await AuditLog.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .select('-datos')
            .populate('usu_id', 'nombre apellido email rol')
            .exec();

        const totalLogs = await AuditLog.countDocuments(query);
        const totalPages = Math.ceil(totalLogs / limit);

        return res.status(200).json({
            ok: true,
            message: 'Logs obtenidos exitosamente',
            data: {
                logs: logs,
                pagination: { totalLogs, currentPage: page, totalPages, limit }
            }
        });
    } catch (error) {
        console.error('Error al obtener los logs:', error);
        return res.status(500).json({ ok: false, message: 'Error interno.' });
    }
};

export const getLogById = async (req, res) => {
    try {
        const { id } = req.params;

        const log = await AuditLog.findById(id)
            .populate('usu_id', 'nombre apellido email rol')
            .lean();

        if (!log) {
            return res.status(404).json({
                ok: false,
                message: 'Log de auditoría no encontrado'
            });
        }

        return res.status(200).json({
            ok: true,
            data: log
        });

    } catch (error) {
        console.error('Error al obtener log por ID:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno al obtener el detalle del log.'
        });
    }
};

//traer datos del usuario solicitado. visualizacion de apelacionesn  //proximamente traer reportes del usuario
export const traerDatosUsuario = async (req, res) => {
    try {
        const userId = req.params.id;

        const usuario = await Usuario.findById(userId)
            .select('-password');
        
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        const response = usuario.toJSON();

        //poner reportes proximamente

        return res.status(200).json({
            ok: true,
            message: 'Datos del usuario obtenidos exitosamente',
            data: response
        });
    } catch (error) {
        console.error('Error al obtener los datos del usuario:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener los datos del usuario.'
        });
    }
};

//bloquear o desbloquear usuario
export const bloquearDesbloquearUsuario = async (req, res) => {
    const targetUserId = req.params.id;
    const adminId = req.userId;

    const { estado, motivo, duracionDias } = req.body;

    const estados = ['activo', 'bloqueado_temporal', 'bloqueado_permanente'];
    
    if (!estados.includes(estado)) {
        return res.status(400).json({
            ok: false,
            message: 'El estado no es valido'
        });
    }

    //validacion para bloqueo temporal
    if (estado === 'bloqueado_temporal' && (!motivo || !duracionDias || duracionDias <= 0)) {
        return res.status(400).json({
            ok: false,
            message: 'Debes especificar el motivo y la duración de bloqueo temporal'
        });
    }

    //validacion para bloqueo permanente 
    if (estado === 'bloqueado_permanente' && (!motivo)) {
        return res.status(400).json({
            ok: false,
            message: 'Debes especificar el motivo del bloqueo permanente'
        });
    }

    try {
        const usuario = await Usuario.findById(targetUserId);

        if (!usuario){
            return res.status(400).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        if (usuario.estado === estado){
            return res.status(200).json({
                ok: true,
                message: `el usuario ya se encuentra en el estado '${estado}'`
            })
        }
        
        let datos_nuevos = { estado };

        const datosAnteriores = { 
            estado: usuario.estado, 
            fechaDesbloqueo: usuario.fechaDesbloqueo || null
        };

        let datos_extra_log = {};

        let tipoBloqueoEmail = null;
        let fechaDesbloqueoEmail = null;

        usuario.estado = estado;

        let detallesLog = `Cambio de estado del usuario ${usuario.email} de '${datosAnteriores.estado}' a '${estado}'.`;

        if (estado === 'bloqueado_temporal') {
            const fechaDesbloqueo = new Date();
            fechaDesbloqueo.setDate(fechaDesbloqueo.getDate() + duracionDias);

            usuario.fechaDesbloqueo = fechaDesbloqueo;

            datos_nuevos.motivo = motivo;
            datos_nuevos.duracionDias = duracionDias;
            detallesLog += ` Motivo: ${motivo}. Duración: ${fechaDesbloqueo.toISOString().split('T')[0]}.`;
            
            tipoBloqueoEmail = 'temporal';
            fechaDesbloqueoEmail = fechaDesbloqueo;

        } else if (estado === 'bloqueado_permanente') {
            usuario.fechaDesbloqueo = null;
            datos_nuevos.motivo = motivo;
            detallesLog += ` Motivo: ${motivo}.`;

        } else if (estado === 'activo') {
            usuario.fechaDesbloqueo = null;
            const perdonadas = perdonarBanderasRecientes(usuario);
            detallesLog += ` Usuario desbloqueado manualmente. Se perdonaron ${perdonadas} banderas recientes.`;
            datos_extra_log = { banderasPerdonadas: perdonadas };
            tipoBloqueoEmail = 'desbloqueo';
        }

        //actualizar usuario
        await usuario.save();

        if (tipoBloqueoEmail) {
            const motivoCorreo = (tipoBloqueoEmail === 'desbloqueo') 
                ? 'Tu cuenta ha sido reactivada por un administrador.' 
                : motivo;
            enviarNotificacionBloqueo(
                usuario.email, 
                usuario.nombre, 
                tipoBloqueoEmail, 
                motivoCorreo, 
                fechaDesbloqueoEmail 
            ).catch(err => console.error("Error background email bloqueo:", err));
        }

        await createLogEvent({
            actorId: adminId,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: targetUserId,
            detalles: detallesLog,
            datos:{
                datos_anteriores: datosAnteriores,
                datos_nuevos: {
                    estado: usuario.estado,
                    fechaDesbloqueo: usuario.fechaDesbloqueo,
                    ...datos_extra_log
                }
            }
        });

        return res.status(200).json({
            ok: true,
            message: 'Usuario actualizado exitosamente',
        });
    } catch (error) {
        console.error('Error al actualizar el usuario:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({
                ok: false,
                message: 'Formato de ID de usuario no válido.'
            });
        }
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al actualizar el usuario.'
        });
    }
};

//traer listado de apelaciones
export const getApelaciones = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let estadosRaw = req.query.estado || req.query['estado[]'];

    let estadosPermitidos = [];

    if (!estadosRaw) {
        // Si no llega nada, por defecto se busca las pendientes
        estadosPermitidos = ['pendiente'];
    } else if (Array.isArray(estadosRaw)) {
        // Array de estados
        estadosPermitidos = estadosRaw;
    } else {
        // filtro simple
        estadosPermitidos = [estadosRaw];
    }

    try {
        const agregationPipeline = [
            { $unwind: '$apelaciones' },
            {
                $match: {
                    'apelaciones.estado': { $in: estadosPermitidos }
                }
            },
            {
                $project: {
                    _id: 0,
                    apelacionId: '$apelaciones._id',
                    estado: '$apelaciones.estado',
                    motivo: '$apelaciones.motivo',
                    fecha: '$apelaciones.createdAt',
                    usuario:
                        {
                            _id: '$_id',
                            nombre: '$nombre',
                            apellido: '$apellido',
                            email: '$email',
                            rol: '$rol',
                            estado: '$estado'
                        }
                }

            },
            //ordenar por fecha de apelacion descendente
            { $sort: { fecha: 1}}
        ];

        const apelaciones = await Usuario.aggregate(agregationPipeline);

        const countResult = await Usuario.aggregate([
            { $unwind: '$apelaciones' },
            { $match: { 'apelaciones.estado': { $in: estadosPermitidos } } },
            { $count: 'total' }
        ]);

        const totalApelaciones = countResult.length > 0 ? countResult[0].total : 0;
        const totalPages = Math.ceil(totalApelaciones / limit);

        return res.status(200).json({
            ok: true,
            message: `Listado de apelaciones obtenido (${estadosPermitidos.join(', ')})`,
            data: {
                apelaciones,
                pagination: {
                    totalApelaciones,
                    currentPage: page,
                    totalPages,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Error al obtener las apelaciones:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener las apelaciones.'
        });
    }
};

export const responderApelacion = async (req, res) => {
    const { userId, apelacionId } = req.params;
    const adminId = req.userId;
    const {nuevoEstado, comentarioAdmin} = req.body;

    const estado = ['aceptada', 'rechazada'];

    if (!estado.includes(nuevoEstado) || !comentarioAdmin) {
        return res.status(400).json({
            ok: false,
            message: 'El estado o el comentario no son validos'
        });
    }

    try {
        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        const apelacion = usuario.apelaciones.id(apelacionId);
        if (!apelacion) {
            return res.status(404).json({
                ok: false,
                message: 'Apelación no encontrada'
            });
        }

        if (apelacion.estado != 'pendiente') {
            return res.status(400).json({
                ok: false,
                message: 'La apelación no está en estado pendiente'
            });
        }

        apelacion.estado = nuevoEstado;
        apelacion.resolucion = comentarioAdmin; // comentario del admin
        apelacion.fechaResolucion = new Date(); // fecha de resolución

        let LogDetalles = `Apelación ${apelacionId} del usuario ${usuario.email}. `;

        if (nuevoEstado === 'aceptada') {
            usuario.estado = 'activo';
            usuario.fechaDesbloqueo = null;
            const perdonadas = perdonarBanderasRecientes(usuario);

            LogDetalles += `Cuenta desbloqueada. Se perdonaron ${perdonadas} banderas recientes.`;

            // enviar notificacion de apelacion aceptada
            enviarNotificacionApelacion(usuario.email, usuario.nombre, 'aceptada', comentarioAdmin)
                .catch(err => console.error("Error background email apelacion:", err));
        } else {
            LogDetalles += `Solicitud rechazada por el administrador. Motivo: ${comentarioAdmin}`;

            // enviar notificacion de apelacion rechazada
            enviarNotificacionApelacion(usuario.email, usuario.nombre, 'rechazada', comentarioAdmin)
                .catch(err => console.error("Error background email apelacion:", err));
        }
        
        await usuario.save();
        
        await createLogEvent({
            actorId: adminId,
            accion: 'SEGURIDAD',
            entidad: 'USUARIO',
            objetoId: userId,
            detalles: LogDetalles,
            datos: {
                apelacionId,
                estadoNuevo: nuevoEstado,
                comentarioAdmin
            }
        });

        return res.status(200).json({
            ok: true,
            message: `Apelación ${nuevoEstado} exitosamente.`,
        });
    } catch (error) {
        console.error('Error al responder la apelación:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al responder la apelación.'
        });
    }
};
