import { Profesional } from '../models/Profesional.model.js';
import { Usuario } from '../models/usuario.model.js';
import { createLogEvent } from '../utils/auditLooger.js';

export const crearProfesional = async (req, res) => {
    try {
        const userId = req.userId;
        const {
            rubro,
            descripcion,
            telefono,
            direccion,
            coordenadas
        } = req.body;
        console.log(userId);
        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        if (usuario.rol === 'profesional') {
            return res.status(400).json({
                ok: false,
                message: 'El usuario ya es profesional'
            });
        }

        const profesionalExistente = await Profesional.findOne({ usuarioId: userId });
        if (profesionalExistente) {
            return res.status(400).json({
                ok: false,
                message: 'El usuario ya tiene un profesional'
            });
        }
        
        const nuevoProfesional = new Profesional({
            usuarioId: userId,
            rubro,
            descripcion,
            telefono,
            direccion,
            coordenadas,
            horarios: getDefaultHorarios()
        });

        await nuevoProfesional.save();

        usuario.rol = 'profesional';
        await usuario.save();

        await createLogEvent({
            actorId: userId,
            accion: 'CREACION',
            entidad: 'Profesional',
            objetoId: nuevoProfesional._id,
            detalles: `Nuevo profesional creado por ${userId}. Rubro: ${rubro}`,
            datos: {
                rubro: nuevoProfesional.rubro,
                descripcion: nuevoProfesional.descripcion,
                telefono: nuevoProfesional.telefono,
            }
        });

        return res.status(201).json({
            ok: true,
            message: 'Profesional creado exitosamente',
        });
    } catch (error) {
        console.error('Error al crear el profesional:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al crear el profesional.'
        });
    }
};

const getDefaultHorarios = () => {
    const defaultHorarios = [];
    for (let i = 0; i < 7; i++) {
        defaultHorarios.push({
            dia: i,
            estado: 'Cerrado',
            intervalos: []
        });
    }
    return defaultHorarios;
};


export const administrarHorarios = async (req, res) => {
    try {
        const userId = req.userId;
        const { dias, estado, intervalos } = req.body;

        const profesional = await Profesional.findOne({ usuarioId: userId });
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Perfil profesional no encontrado'
            });
        }
        
        const horarioAnterior = profesional.horarios.length > 0 
            ? profesional.horarios.map(h => h.toObject()) 
            : getDefaultHorarios();

        let horariosActuales = profesional.horarios.length > 0 ? profesional.horarios.toObject() : getDefaultHorarios();

        const horariosMap = new Map();
        horariosActuales.forEach(h => horariosMap.set(h.dia, h));

        const newIntervalos = estado === 'Abierto' ? (intervalos || []) : [];
        
        dias.forEach(dia => {
            const horarioModificado = {
                dia: dia,
                estado: estado,
                intervalos: newIntervalos
            }
            horariosMap.set(dia, horarioModificado);
        });

        const horariosActualizados = Array.from(horariosMap.values()).sort((a, b) => a.dia - b.dia);

        profesional.horarios = horariosActualizados;

        await profesional.save();

        await createLogEvent({
            actorId: userId,
            accion: 'ACTUALIZACION',
            entidad: 'Profesional',
            objetoId: userId,
            detalles: 'Horarios actualizados',
            datos: {
                horarioAnterior: horarioAnterior,
                horarioNuevo: horariosActualizados
            }
        });

        return res.status(200).json({
            ok: true,
            message: 'Horarios actualizados exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar los horarios:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                ok: false,
                message: 'Error de validación en los datos de horarios. Revisa el formato de días (0-6) o las horas (HH:MM).',
                errors: messages
            });
        }

        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al actualizar los horarios.'
        });
    }
};

export const obtenerHorarios = async (req, res) => {
    try {
        const userId = req.userId;

        const profesional = await Profesional.findOne({ usuarioId: userId }).select('horarios');
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Perfil profesional no encontrado'
            });
        }

        return res.status(200).json({
            ok: true,
            message: 'Horarios del profesional obtenidos exitosamente',
            horarios: profesional.horarios
        });
    } catch (error) {
        console.error('Error al obtener los horarios:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener los horarios.'
        });
    }
};

// desactiva o activar el estado de un profesional
export const cambioEstadoProfesional = async (req, res) => {
    try {
        const userId = req.userId;

        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        if (usuario.estado !== 'activo') {
            return res.status(400).json({
                ok: false,
                message: 'El usuario no está activo o se encuentra bloqueado temporalmente.'
            });
        }

        const profesional = await Profesional.findOne({ usuarioId: userId }).select('estado');
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Perfil profesional no encontrado'
            });
        }
        //si el estado es 'activo', se desactiva el profesional
        const estadoAnterior = profesional.estado;
        const estadoNuevo = estadoAnterior === 'activo' ? 'inactivo' : 'activo';

        profesional.estado = estadoNuevo;
        await profesional.save();

        await createLogEvent({
            actorId: userId,
            accion: 'ACTUALIZACION',
            entidad: 'Profesional',
            objetoId: userId,
            detalles: `Estado del profesional cambiado de ${estadoAnterior} a ${estadoNuevo}`,
            datos: {
                estadoAnterior: estadoAnterior,
                estadoNuevo: estadoNuevo
            }
        });

        return res.status(200).json({
            ok: true,
            message: 'Estado del profesional actualizado exitosamente',
        });

    } catch (error) {
        console.error('Error al actualizar el estado del profesional:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                ok: false,
                message: 'Error de validación de Mongoose.',
                details: error.errors
            });
        }
        
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al actualizar el estado del profesional.'
        });
    }
};
        
//traer perfil profesional

//actualizar perfil profesional
