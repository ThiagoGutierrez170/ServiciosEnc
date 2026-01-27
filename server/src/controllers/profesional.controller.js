import { Profesional } from '../models/Profesional.model.js';
import { Usuario } from '../models/Usuario.model.js';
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

        // en caso de que sea un admin, no se le cambiara el rol
        if (usuario.rol !== 'admin') {
            usuario.rol = 'profesional';
            await usuario.save();
        }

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
            objetoId: profesional._id,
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
            objetoId: profesional._id,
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
export const getPerfilProfesional = async (req, res) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({
                ok: false,
                message: 'No autorizado'
            });
        }

        const profesional = await Profesional.findOne({ usuarioId: userId })
            .populate('usuarioId', 'nombre apellido foto email')
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Perfil profesional no encontrado o no existe'
            });
        }

        return res.status(200).json({
            ok: true,
            message: 'Perfil profesional obtenido exitosamente',
            perfil: profesional
        });
    } catch (error) {
        console.error('Error al obtener el perfil profesional:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener el perfil profesional.'
        });
    }
};

//actualizar perfil profesional
export const actualizarPerfilProfesional = async (req, res) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({
                ok: false,
                message: 'usuario no encotrado'
            });
        }

        const profesional = await Profesional.findOne({ usuarioId: userId });
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Perfil profesional no encontrado o no existe'
            });
        }
        
        const { rubro, descripcion, telefono, direccion, coordenadas } = req.body;
        const update = {};
        const datos_anteriores= {};
        const datos_nuevos = {};

        if (rubro && profesional.rubro !== rubro) {
            update.rubro = rubro;
            datos_anteriores.rubro = profesional.rubro;
            datos_nuevos.rubro = rubro;
        }
        if (descripcion && profesional.descripcion !== descripcion) {
            update.descripcion = descripcion;
            datos_anteriores.descripcion = profesional.descripcion;
            datos_nuevos.descripcion = descripcion;
        }
        if (telefono && profesional.telefono !== telefono) {
            update.telefono = telefono;
            datos_anteriores.telefono = profesional.telefono;
            datos_nuevos.telefono = telefono;
        }
        if (direccion && profesional.direccion !== direccion) {
            update.direccion = direccion;
            datos_anteriores.direccion = profesional.direccion;
            datos_nuevos.direccion = direccion;
        }
        if (coordenadas === null) {
            if (profesional.coordenadas) { 
                update.coordenadas = undefined; 
                datos_anteriores.coordenadas = profesional.coordenadas;
                datos_nuevos.coordenadas = "Eliminadas";
            }
        } else if (coordenadas && coordenadas.coordinates && coordenadas.coordinates.length === 2) {
            const latNew = coordenadas.coordinates[1];
            const lonNew = coordenadas.coordinates[0];
            const latOld = profesional.coordenadas?.coordinates?.[1];
            const lonOld = profesional.coordenadas?.coordinates?.[0];

            if (latNew !== latOld || lonNew !== lonOld) {
                update.coordenadas = coordenadas;
                datos_anteriores.coordenadas = profesional.coordenadas;
                datos_nuevos.coordenadas = coordenadas;
            }
        }

        if (Object.keys(update).length === 0) {
            return res.status(400).json({
                ok: false,
                message: 'No hay campos para actualizar'
            });
        }

        Object.assign(profesional, update);
        await profesional.save();

        await createLogEvent({
            actorId: userId,
            accion: 'ACTUALIZACION',
            entidad: 'Profesional',
            objetoId: profesional._id,
            detalles: `Actualización de perfil exitosa. Campos modificados: ${Object.keys(update).join(', ')}`,
            datos: { // estructura de datos antes y despues de la actualización
                datos_anteriores: datos_anteriores, 
                datos_nuevos: datos_nuevos 
            }
        });

        return res.status(200).json({
            ok: true,
            message: 'Perfil actualizado exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar el perfil profesional:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                ok: false,
                message: 'Error de validación de Mongoose.',
                details: error.errors
            });
        }
        
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al actualizar el perfil profesional.'
        });
    }
};

//listado de profesionales
export const listarProfesionales = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const { rubro, search } = req.query;
        let filtro = { estado: 'activo'};

        if (rubro) {
            filtro.rubro = rubro;
        }

        //filtro de búsqueda por nombre, apellido, descripción o dirección
        if (search) {
            const regex = new RegExp(search, 'i');

            const usuariosEncontrados = await Usuario.find({
                $or: [
                    { nombre: regex },
                    { apellido: regex }
                ]
            }).select('_id');
            
            const userIds = usuariosEncontrados.map(u => u._id);

            filtro = {
                ...filtro,
                $or: [
                    { usuarioId: { $in: userIds } },
                    { descripcion: regex },
                    { direccion: regex }
                ]
            };
        }

        const [profesionales, total] = await Promise.all([
            Profesional.find(filtro)
                .populate('usuarioId', 'nombre apellido foto')
                // limpiar campos no necesarios para mostrar en la lista
                .select('-horarios -__v') 
                .skip(skip)
                .limit(limit),
                Profesional.countDocuments(filtro)
        ]);

        const totalPages = Math.ceil(total / limit);

        return res.status(200).json({
            ok: true,
            message: 'Listado de profesionales obtenidos exitosamente',
            data: {
                profesionales,
                pagination: {
                    total,
                    totalPages,
                    currentPage: page,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Error al listar profesionales:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al listar profesionales.'
        });
    }
};

//visualizar perfil profesional (para los usuarios que busquen contratar)
export const visualizarProfesional = async (req, res) => {
    try {
        const profesionalId = req.params.id;

        const profesional = await Profesional.findById(profesionalId).populate('usuarioId', 'nombre apellido foto email');
        if (!profesional) {
            return res.status(404).json({
                ok: false,
                message: 'Perfil profesional no encontrado o no existe'
            });
        }

        if (profesional.estado !== 'activo') {
            return res.status(422).json({
                ok: false,
                message: 'El profesional no está activo o se encuentra bloqueado temporalmente.'
            });
        }

        return res.status(200).json({
            ok: true,
            message: 'Perfil profesional obtenido exitosamente',
            perfil: profesional
        });
    } catch (error) {
        console.error('Error al obtener el perfil profesional:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al obtener el perfil profesional.'
        });
    }
};