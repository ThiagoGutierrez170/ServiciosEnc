import { Servicios } from '../models/Servicio.model.js';
import { Usuario } from '../models/Usuario.model.js';
import { Profesional } from '../models/Profesional.model.js';
import { createLogEvent } from '../utils/auditLooger.js';
import {
    enviarNotificacionNuevaSolicitud,
    enviarNotificacionRespuestaSolicitud,
    enviarNotificacionCancelacion
} from '../utils/emailService.js';


const DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const horaAMinutos = (hora) => {
    if (hora === '24:00') {
        return 24 * 60;
    }
    const [h, m] = hora.split(':').map(Number);
    if (isNaN(h) || isNaN(m)) return -1;
    return h * 60 + m;
};

const esHoraValida = (horarios, fechaServicioDate) => {
    // 0 = Domingo, 6 = Sábado.
    const diaSemana = fechaServicioDate.getDay();
    const horarioDia = horarios.find(h => h.dia === diaSemana);

    if (!horarioDia) {
        return false; // si no hay horario para el día, no es válido
    }

    const { estado, intervalos } = horarioDia;

    if (estado === 'Cerrado') {
        return false; // si el estado es Cerrado, no es válido
    }

    //verificar si el servicio se encuentra dentro del horario
    if (estado === 'Abierto') {
        if (!intervalos || intervalos.length === 0) {
            return false; // si el estado es Abierto y no hay intervalos, no es válido
        }

        const horaSolitadaMinutos = fechaServicioDate.getHours() * 60 + fechaServicioDate.getMinutes();
        for (const intervalo of intervalos) {
            const aperturaMinutos = horaAMinutos(intervalo.apertura);
            let cierreMinutos = horaAMinutos(intervalo.cierre);

            if (cierreMinutos === 0 && aperturaMinutos !== 0) { 
                cierreMinutos = 24 * 60;
            }

            // si la apertura es igual o mayor que el cierre, es intervalo invalido
            if (aperturaMinutos >= cierreMinutos) {
                console.warn(`Intervalo de horario inválido detectado (Apertura: ${intervalo.apertura} >= Cierre: ${intervalo.cierre}). Ignorado.`);
                continue; 
            }

            if (horaSolitadaMinutos >= aperturaMinutos && horaSolitadaMinutos < cierreMinutos) { 
                return true;
            }
        }
    }
    return false;
}

export const crearServicio = async (req, res) => {
    try {
        const userId = req.userId;
        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        if (usuario.verificado === false) {
            return res.status(401).json({
                ok: false,
                message: 'El usuario no ha sido verificado.'
            });
        }
        
        if (usuario.estado !== 'activo') {
            return res.status(401).json({
                ok: false,
                message: 'El usuario no está activo o se encuentra bloqueado temporalmente y no puede crear un servicio.'
            });
        }

        const {
            profesionalId,
            descripcion,
            clienteDireccion,
            coordenadas,
            fechaHoraServicio 
        } = req.body;

        const profesional = await Profesional.findById(profesionalId)
            .populate('usuarioId');

        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Profesional no encontrado'
            });
        }

        if (profesional.usuarioId._id.toString() === userId) {
            return res.status(422).json({
                ok: false,
                message: 'No puedes solicitar un servicio a tu propio perfil de profesional.'
            });
        }

        if (profesional.estado !== 'activo') {
            return res.status(422).json({
                ok: false,
                message: 'El profesional no está activo o se encuentra bloqueado temporalmente.'
            });
        }

        if (!profesional.horarios || profesional.horarios.length === 0) {
             return res.status(400).json({
                ok: false,
                message: 'El profesional no tiene un horario de disponibilidad configurado.'
            });
        }

        const fechaServicioDate = new Date(fechaHoraServicio);

        if (isNaN(fechaServicioDate)) {
            return res.status(400).json({
                ok: false,
                message: 'El formato de fecha y hora del servicio es inválido.',
            });
        }

        if (fechaServicioDate < new Date()) {
            return res.status(400).json({
                ok: false,
                message: 'La fecha y hora solicitada no puede ser anterior a la fecha actual.',
            });
        }

        if (!esHoraValida(profesional.horarios, fechaServicioDate)) { 
            // Mensaje de error detallado
            const diaSolicitado = DIAS_SEMANA[fechaServicioDate.getDay()];
            // Usar 'es-AR' para asegurar el formato 24h en la salida si la hora está en 24h
            const horaSolicitada = fechaServicioDate.toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit', hour12: false });

            return res.status(400).json({
                ok: false,
                message: `La fecha y hora solicitada (${diaSolicitado} a las ${horaSolicitada}) está fuera del horario de disponibilidad del profesional. Por favor, seleccione un horario válido.`,
                codigoError: 'HORARIO_NO_DISPONIBLE'
            });
        }

        const nuevoServicio = new Servicios({
            usuarioId: userId,
            profesionalId: profesionalId,
            descripcion,
            clienteDireccion,
            coordenadas,
            fechaHoraServicio,
        });

        await nuevoServicio.save();

        try {
            await enviarNotificacionNuevaSolicitud(
                profesional.usuarioId.email, // Email del profesional
                profesional.usuarioId.nombre, // Nombre del profesional
                usuario.nombre + ' ' + usuario.apellido, // Nombre del cliente
                fechaHoraServicio,
                descripcion
            );
        } catch (emailError) {
            console.error("Error enviando email al profesional:", emailError);
        }

        await createLogEvent({
            actorId: userId,
            accion: 'CREACION',
            entidad: 'Servicio',
            objetoId: nuevoServicio._id,
            detalles: `Nuevo servicio creado por ${userId}. Profesional: ${profesionalId}`,
            datos: {
                descripcion: nuevoServicio.descripcion,
                clienteDireccion: nuevoServicio.clienteDireccion,
                coordenadas: nuevoServicio.coordenadas,
                fechaHoraServicio: nuevoServicio.fechaHoraServicio,
            }
        });
        return res.status(201).json({
            ok: true,
            message: 'Servicio creado exitosamente',
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                ok: false,
                message: 'Error de validación de datos',
                errors: error.errors
            });
        }
        console.error('Error al crear el servicio:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al crear el servicio.'
        });
    }
};

const ESTADOS_SERVICIOS = ['pendiente', 'finalizada', 'aceptada', 'rechazada', 'cancelado'];

//traer los servicios de un profesional *pendientes, realizados, aceptados, rechazados
export const obtenerServiciosProfesional = async (req, res) => {
    try {
        const userId = req.userId;
        const status = req.query.status || 'pendiente';

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        if (!ESTADOS_SERVICIOS.includes(status)) {
            return res.status(400).json({
                ok: false,
                message: 'Estado no válido'
            });
        }

        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        const profesional = await Profesional.findOne({ usuarioId: userId });
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'No tienes un perfil de profesional asociado.'
            });
        }

        const ahora = new Date();

        const queryPrincipal = { 
            profesionalId: profesional._id, 
            estado: status 
        };

        if (status === 'aceptada') {
            queryPrincipal.fechaHoraServicio = { $gt: ahora }; 
        }

        const populateCliente = {
            path: 'usuarioId',
            select: 'nombre apellido email foto telefono'
        };

        const [serviciosVencidos, servicios, total] = await Promise.all([
            Servicios.find({
                profesionalId: profesional._id,
                estado: 'aceptada',
                fechaHoraServicio: { $lte: ahora }
            })
            .select('_id fechaHoraServicio usuarioId estado valorado descripcion clienteDireccion')
            .populate(populateCliente)
            .sort({ fechaHoraServicio: 1 }), 

            Servicios.find(queryPrincipal)
            .select('_id fechaHoraServicio usuarioId estado valorado descripcion clienteDireccion')
            .populate(populateCliente)
            .sort({ fechaHoraServicio: 1 })
            .skip(skip)
            .limit(limit),

            Servicios.countDocuments(queryPrincipal)
        ]);

        const totalPages = Math.ceil(total / limit);

        return res.status(200).json({
            ok: true,
            message: 'Servicios obtenidos exitosamente',
            data: {
                alertaVencidos: serviciosVencidos.length > 0,
                pendientesFinalizar: serviciosVencidos, 
                servicios: servicios,
                pagination: {
                    total,
                    totalPages,
                    currentPage: page,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Error al obtener los servicios:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener los servicios.'
        });
    }
};

export const getDetalleServicio = async (req, res) => {
    try {
        const userId = req.userId;
        const { idServicio } = req.params;

        const servicio = await Servicios.findById(idServicio)
            .populate('usuarioId', 'nombre apellido email telefono')
            .populate({
                path: 'profesionalId',
                populate: { 
                    path: 'usuarioId', 
                    select: 'nombre apellido email telefono' 
                }
            });

        if (!servicio) {
            return res.status(404).json({
                ok: false,
                message: 'Servicio no encontrado'
            });
        }

        //verificar que el usuario sea el que solicito el servicio
        const esCliente = servicio.usuarioId._id.toString() === userId;
        let esProfesionalAsignado = false;

        //verificar que el usuario sea el profesional asignado
        if (!esCliente) {
            const perfilProfesional = await Profesional.findOne({ usuarioId: userId });
            esProfesionalAsignado = perfilProfesional && 
                servicio.profesionalId._id.toString() === perfilProfesional._id.toString();
        }

        if (!esCliente && !esProfesionalAsignado) {
            return res.status(403).json({
                ok: false,
                message: 'No tienes permisos para acceder a los detalles de este servicio.'
            });
        }
        
        let respuestaData = {
            servicio: {
                _id: servicio._id,
                fecha: servicio.fechaHoraServicio, 
                estado: servicio.estado,
                descripcion: servicio.descripcion, 
                direccion: servicio.clienteDireccion, 
                coordenadas: servicio.coordenadas
            },
            detalles: null,
            rolEnServicio: esCliente ? 'CLIENTE' : 'PROFESIONAL'
        };

        if (esCliente) {
            //si el usuario es el cliente, se omite sus datos y se muestra los del profesional
            respuestaData.detalles = {
                nombre: servicio.profesionalId.usuarioId.nombre,
                apellido: servicio.profesionalId.usuarioId.apellido,
                email: servicio.profesionalId.usuarioId.email,
                telefono: servicio.profesionalId.usuarioId.telefono,
                rubro: servicio.profesionalId.rubro,
                foto: servicio.profesionalId.usuarioId.foto
            };
        } else {
            //si el usuario es el profesional, se omite sus datos y se muestra los del cliente
            respuestaData.detalles = {
                nombre: servicio.usuarioId.nombre,
                apellido: servicio.usuarioId.apellido,
                email: servicio.usuarioId.email,
                telefono: servicio.usuarioId.telefono,
                foto: servicio.usuarioId.foto
            };
        }

        return res.status(200).json({
            ok: true,
            message: 'Servicio obtenido exitosamente',
            data: respuestaData
        });

    } catch (error) {
        console.error('Error al obtener el servicio por profesional:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({
                ok: false,
                message: 'ID de servicio inválido.'
            });
        }

        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener el servicio.'
        });
    }
};

//traer todos los servicios realizados por un usuario *pendientes, aceptados, rechazados
export const obtenerServiciosUsuario = async (req, res) => {
    try {
        const userId = req.userId;
        const status = req.query.status || 'pendiente';
        
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        if (!ESTADOS_SERVICIOS.includes(status)) {
            return res.status(400).json({
                ok: false,
                message: 'El estado solicitado no es válido'
            });
        }

        const filtro = { 
            usuarioId: userId, 
            estado: status 
        };

        const populateProfesional = {
            path: 'profesionalId',
            select: 'rubro',
            populate: { 
                path: 'usuarioId', 
                select: 'nombre apellido email foto' 
            }
        };

        const [serviciosSinValorar, servicios, total] = await Promise.all([
            // alertas (sin valorar)
            Servicios.find({
                usuarioId: userId,
                estado: 'finalizada',
                valorado: false 
            })
            .select('_id fechaHoraServicio profesionalId estado valorado descripcion')
            .populate(populateProfesional),

            // servicios
            Servicios.find(filtro)
                .select('_id fechaHoraServicio profesionalId estado valorado descripcion')
                .populate(populateProfesional)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Servicios.countDocuments(filtro)
        ]);

        if (total === 0 && serviciosSinValorar.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'No ha realizado ningún servicio en esta categoría.'
            });
        }

        const totalPages = Math.ceil(total / limit);

        return res.status(200).json({
            ok: true,
            message: 'Servicios obtenidos exitosamente',
            data: {
                alertaValoracion: serviciosSinValorar.length > 0,
                pendientesValoracion: serviciosSinValorar,
                servicios: servicios,
                pagination: {
                    total,
                    totalPages,
                    currentPage: page,
                    limit
                }
            }
        });

    } catch (error) {
        console.error('Error al obtener los servicios:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener los servicios.'
        });
    }
};

//aceptar/rechazar un servicio
export const responderServicio = async (req, res) => {
    try {
        const userId = req.userId;
        const { idServicio } = req.params;
        const { accion } = req.body;

        if (!['aceptada', 'rechazada'].includes(accion)) {
            return res.status(400).json({
                ok: false,
                message: 'La acción no es válida'
            });
        }

        const servicio = await Servicios.findById(idServicio)
            .populate('usuarioId'); //se oobtiene para el email del cliente

        if (!servicio) {
            return res.status(404).json({
                ok: false,
                message: 'Servicio no encontrado'
            });
        }

        const profesional = await Profesional.findOne({ usuarioId: userId });
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'No tienes un perfil de profesional para realizar esta acción.'
            });
        }

        // verificar que el usuario sea el profesional asignado
        if (servicio.profesionalId.toString() !== profesional._id.toString()) {
            return res.status(403).json({
               ok: false,
               message: 'No tienes permisos para aceptar este servicio. Solo el profesional asignado puede hacerlo.'
            });
        }

        if (servicio.estado !== 'pendiente') {
            return res.status(400).json({
                ok: false,
                message: `El servicio ya fue ${servicio.estado}. No se puede responder.`
            });
        }

        let nuevoEstado = accion === 'aceptada' ? 'aceptada' : 'rechazada';
        servicio.estado = nuevoEstado;
        await servicio.save();

        try {
            const usuarioProfesional = await Usuario.findById(userId);
            
            await enviarNotificacionRespuestaSolicitud(
                servicio.usuarioId.email, // Email del cliente (obtenido de la solicitud)
                servicio.usuarioId.nombre, // Nombre del cliente
                usuarioProfesional.nombre + ' ' + usuarioProfesional.apellido, // Nombre del profesional
                nuevoEstado // si fue aceptada o rechazada
            );
        } catch (emailError) {
            console.error("Error enviando email al cliente:", emailError);
        }

        await createLogEvent({
            actorId: userId, //id del usuario del profesional
            accion: 'ACTUALIZACION',
            entidad: 'Servicio',
            objetoId: idServicio,
            detalles: `El servicio ha sido ${accion === 'aceptada' ? 'aceptado' : 'rechazado'} exitosamente.`,
            datos: {
                estado: servicio.estado,
            }
        });

        return res.status(200).json({
            ok: true,
            // el serviocio ha sido variable exitosamente
            message: `El servicio ha sido ${accion === 'aceptada' ? 'aceptado' : 'rechazado'} exitosamente.`,
        });
    } catch (error) {
        console.error('Error al aceptar el servicio:', error);

        if (error.name === 'CastError') {
            return res.status(400).json({
                ok: false,
                message: 'ID de servicio inválido.'
            });
        }

        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al aceptar el servicio.'
        });
    }
};

// Cancelar el servicio
export const cancelarServicio = async (req, res) => {
    try {
        const userId = req.userId;
        const { idServicio } = req.params;
        const { motivo } = req.body;

        const servicio = await Servicios.findById(idServicio)
            .populate('usuarioId') 
            .populate({
                path: 'profesionalId',
                populate: { path: 'usuarioId' } 
            });

        if (!servicio) {
            return res.status(404).json({ ok: false, message: 'Servicio no encontrado' });
        }

        const estadoAnterior = servicio.estado;

        const esCliente = servicio.usuarioId._id.toString() === userId.toString();
        
        let esProfesional = false;
        
        const profesional = await Profesional.findOne({ usuarioId: userId });
        
        if (profesional && servicio.profesionalId._id.toString() === profesional._id.toString()) {
            esProfesional = true;
        }

        if (!esCliente && !esProfesional) {
            return res.status(403).json({
                ok: false,
                message: 'No tienes permisos para cancelar este servicio.'
            });
        }

        const estadosPermitidos = ['pendiente', 'aceptada'];
        if (!estadosPermitidos.includes(servicio.estado)) {
            return res.status(400).json({
                ok: false,
                message: 'El servicio ya fue finalizado o cancelado.'
            });
        }

        servicio.estado = 'cancelado';
        servicio.motivoCancelacion = motivo;
        servicio.canceladoPor = userId;

        await servicio.save();

        try {
            if (esCliente) {
                await enviarNotificacionCancelacion(
                    servicio.profesionalId.usuarioId.email, 
                    servicio.profesionalId.usuarioId.nombre, 
                    servicio.usuarioId.nombre + ' ' + servicio.usuarioId.apellido, 
                    motivo
                );
            } else {
                await enviarNotificacionCancelacion(
                    servicio.usuarioId.email, 
                    servicio.usuarioId.nombre, 
                    servicio.profesionalId.usuarioId.nombre + ' ' + servicio.profesionalId.usuarioId.apellido, 
                    motivo
                );
            }
        } catch (emailError) {
            console.error("Error enviando email de cancelación:", emailError);
        }

        await createLogEvent({
            actorId: userId,
            accion: 'ACTUALIZACION',
            entidad: 'Servicio',
            objetoId: idServicio,
            detalles: `Servicio cancelado por ${userId}. Motivo: ${motivo}`,
            datos: {
                estadoAnterior,
                motivo,
                usuarioCancelado: esCliente ? 'cliente' : 'profesional',
                usuarioCanceladoId: userId,
            }
        });

        return res.status(200).json({
            ok: true,
            message: `Servicio cancelado exitosamente por el ${esCliente ? 'cliente' : 'profesional'}.`,
        });
    } catch (error) {
        console.error('Error al cancelar el servicio:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ ok: false, message: 'ID de servicio inválido.' });
        }
        return res.status(500).json({ ok: false, message: 'Error interno.' });
    }
};

//finalizar el servicio por el profesional
export const finalizarServicio = async (req, res) => {
    try {
        const userId = req.userId;
        const { idServicio } = req.params;

        const servicio = await Servicios.findById(idServicio);

        if (!servicio) {
            return res.status(404).json({
                ok: false,
                message: 'Servicio no encontrado'
            });
        }

        const profesional = await Profesional.findOne({ usuarioId: userId });
        if (!profesional) {
            return res.status(403).json({
                ok: false,
                message: 'No tienes un permisos para realizar esta acción.'
            });
        }

        // verificar que el usuario sea el profesional asignado
        if (servicio.profesionalId.toString() !== profesional._id.toString()) {
            return res.status(403).json({
               ok: false,
               message: 'No tienes permiso para finalizar este servicio. Solo el profesional asignado puede hacerlo.'
            });
        }

        if (servicio.estado !== 'aceptada') {
            return res.status(400).json({
                ok: false,
                message: `No se puede finalizar el servicio, no está aceptado.`
            });
        }

        const fechaServicio = new Date(servicio.fechaHoraServicio);
        const ahora = new Date();

        if (ahora < fechaServicio) {
            return res.status(422).json({ 
                ok: false,
                message: 'No puedes finalizar el servicio antes de la hora programada.',
                detalles: `Fecha servicio: ${fechaServicio.toLocaleString()}, Fecha actual: ${ahora.toLocaleString()}`
            });
        }
        
        servicio.estado = 'finalizada';
        await servicio.save();

        await createLogEvent({
            actorId: userId,
            accion: 'ACTUALIZACION',
            entidad: 'Servicio',
            objetoId: idServicio,
            detalles: `Servicio finalizado por ${profesional._id}.`,
            datos: {
                estadoAnterior: 'aceptada', 
                estadoNuevo: 'finalizada'
            }
        });

        res.status(200).json({
            ok: true,
            message: 'Servicio finalizado exitosamente',
        });
    } catch (error) {
        console.error('Error al finalizar el servicio:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({
                ok: false,
                message: 'ID de servicio inválido.'
            });
        }

        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al finalizar el servicio.'
        });
    }
};
