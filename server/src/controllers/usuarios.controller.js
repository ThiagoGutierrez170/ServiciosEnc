import { Usuario } from '../models/Usuario.model.js';
import { Servicios } from '../models/Servicio.model.js';
import { Profesional } from '../models/Profesional.model.js';
import bcrypt from 'bcryptjs';
import { createLogEvent } from '../utils/auditLooger.js';
import { validarFechaNacimiento } from '../utils/dateValidacion.js';
import { enviarNotificacionNuevaApelacion } from '../utils/emailService.js';
import cloudinary, { uploadToCloudinary } from '../utils/cloudinary.js';

export const getUsuarioPerfil = async (req, res) => {
    // se obtiene el id ya validado en el middleware
    const userId = req.userId;
    try {
        const usuario = await Usuario.findById(userId)
        .select('-password -codigoVerificacion -codigoVerificacionExpires -lastLogin -loginAttempts -verificationAttempts -lockUntil');
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }
        return res.status(200).json({
            ok: true,
            message: 'Perfil obtenido exitosamente',
            data: usuario
        });
    } catch (error) {
        console.error('Error al obtener el perfil del usuario:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor',
        });
    }
};

export const editarUsuario = async (req, res) => {
    //campos permitidos para actualizar
    const { nombre, apellido, telefono, fechaNacimiento, } = req.body;

    const userId = req.userId;
    const update = {}; 
    const datos_anteriores = {};
    const datos_nuevos = {};
    try {
        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        //verificar si la fecha de nacimiento es valida
        if (fechaNacimiento && !validarFechaNacimiento(fechaNacimiento)) {
            return res.status(400).json({
                ok: false,
                message: 'La fecha de nacimiento no es valida'
            });
        }

        if (nombre && usuario.nombre !== nombre) {
            update.nombre = nombre;
            datos_anteriores.nombre = usuario.nombre;
            datos_nuevos.nombre = nombre;
        }
        
        if (apellido && usuario.apellido !== apellido) {
            update.apellido = apellido;
            datos_anteriores.apellido = usuario.apellido;
            datos_nuevos.apellido = apellido;
        }

        if (telefono && usuario.telefono !== telefono) {
            update.telefono = telefono;
            datos_anteriores.telefono = usuario.telefono;
            datos_nuevos.telefono = telefono;
        }
        
        if (fechaNacimiento && new Date(usuario.fechaNacimiento).toISOString().split('T')[0] !== fechaNacimiento) {
            update.fechaNacimiento = fechaNacimiento;
            datos_anteriores.fechaNacimiento = usuario.fechaNacimiento;
            datos_nuevos.fechaNacimiento = fechaNacimiento;
        }

        // Validación de campos
        if (Object.keys(update).length === 0) {
            return res.status(400).json({
                ok: false,
                message: 'No hay campos para actualizar'
            });
        }
        
        Object.assign(usuario, update);
        await usuario.save();

        await createLogEvent({
            actorId: usuario._id,
            accion: 'ACTUALIZACION', 
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: `Actualización de perfil exitosa. Campos modificados: ${Object.keys(update).join(', ')}`,
            datos: { // estructura de datos antes y despues de la actualización
                datos_anteriores: datos_anteriores, 
                datos_nuevos: datos_nuevos 
            }
        });

        //preparar respuesta sin campos sensibles
        const response = usuario.toJSON();
        delete response.password;
        delete response.codigoVerificacion;

        return res.status(200).json({
            ok: true,
            message: 'Perfil actualizado exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar datos:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                ok: false,
                message: 'Error de validación de Mongoose.',
                details: error.errors
            });
        }
        
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al actualizar datos.'
        });
    }
};

export const cambiarPassword = async (req, res) => {
    const { passwordActual, newPassword } = req.body;
    const userId = req.userId;

    try {
        const usuario = await Usuario.findById(userId);

        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        //validar campos
        if (!passwordActual || !newPassword) {
            return res.status(400).json({
                ok: false,
                message: 'Faltan campos para cambiar la contraseña'
            });
        }

        //verifica que la nueva contraseña cumpla con la longitud minima
        if (newPassword.length < 8) {
            return res.status(400).json({
                ok: false,
                message: 'La nueva contraseña debe tener al menos 8 caracteres'
            });
        }

        //verifica que la contraseña actual contra el hash almacenado
        const passwordCorrecto = await bcrypt.compare(passwordActual, usuario.password);
        if (!passwordCorrecto) {
            await createLogEvent({
                actorId: usuario._id,
                accion: 'SEGURIDAD',
                entidad: 'Usuario',
                objetoId: usuario._id,
                detalles: 'Cambio de contraseña fallido: La contraseña actual es incorrecta.',
            });

            return res.status(400).json({
                ok: false,
                message: 'La contraseña actual es incorrecta'
            });
        }

        //actualiza la contraseña
        usuario.password = newPassword;
        await usuario.save();

        await createLogEvent({
            actorId: usuario._id,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: usuario._id,
            datos: { email: usuario.email },
            detalles: 'Cambio de contraseña exitosa'
        });

        res.clearCookie('token');

        return res.status(200).json({
            ok: true,
            message: 'Contraseña cambiada exitosamente. requiere iniciar sesión de nuevo.'
        });
    } catch (error) {
        console.error('Error al cambiar la contraseña:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                ok: false,
                message: 'Error de validación de Mongoose.',
                details: error.errors
            });
        }
        
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al cambiar la contraseña.'
        });
    }
};

export const eliminarUsuario = async (req, res) => {
    const userId = req.userId;
    try {
        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }

        const serviciosSolicitados = await Servicios.findOne({ usuarioId: userId });
        if (serviciosSolicitados) {
            return res.status(400).json({
                ok: false,
                message: 'No puedes eliminar un usuario que haya solicitado algún servicio.'
            });
        }

        const perfilProfesional = await Profesional.findOne({ usuarioId: userId });
        let datosPerfilProfesional = null;

        if (perfilProfesional) {
            const serviciosRealizados = await Servicios.findOne({ profesionalId: perfilProfesional._id });
            if (serviciosRealizados) {
                return res.status(400).json({
                    ok: false,
                    message: 'No puedes eliminar un usuario que haya realizado algún servicio.'
                });
            }
            datosPerfilProfesional = {
                detalle: "Eliminación de perfil profesional exitosa",
                perfilProfesionalId: perfilProfesional._id,
                rubro: perfilProfesional.rubro,
                descripcion: perfilProfesional.descripcion,
            };

            await Profesional.findByIdAndDelete(perfilProfesional._id);
        }

        await Usuario.findByIdAndDelete(userId);
        
        //limpiar la cookie
        res.clearCookie('token');

        await createLogEvent({
            actorId: usuario._id,
            accion: 'ELIMINACION',
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: 'El usuario ha eliminado su cuenta exitosamente.',
            datos: {
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                email: usuario.email,
                rol: usuario.rol,
                infoProfesional: datosPerfilProfesional,
            },
        });

        return res.status(200).json({
            ok: true,
            message: 'Usuario eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar el usuario:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al eliminar el usuario.'
        });
    }
};

export const crearApelacion = async (req, res) => { 
    const userId = req.userId;
    const { motivo } = req.body;

    try {
        if (!motivo || motivo.length < 10) {
            return res.status(400).json({
                ok: false,
                message: 'El motivo de la apelación es requerido y debe tener al menos 10 caracteres'
            });
        }

        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                message: 'Usuario no encontrado'
            });
        }
        
        if (usuario.estado == 'activo') {
            return res.status(400).json({
                ok: false,
                message: 'Tu cuenta no está bloqueada. No puedes crear una apelación.'
            });
        }

        //verifica si ya existe una apelacion pendiente
        const apelacionPendiente = usuario.apelaciones.some(apelacion => apelacion.estado === 'pendiente');
        if (apelacionPendiente) {
            return res.status(400).json({
                ok: false,
                message: 'Ya tienes una apelación pendiente. Por favor, espera nuestra respuesta.'
            });
        }

        //crear apelacion
        const nuevaApelacion ={
            motivo,
        };

        usuario.apelaciones.push(nuevaApelacion);

        await usuario.save();

        createLogEvent({
            actorId: userId,
            accion: 'CREACION',
            entidad: 'USUARIO',
            objetoId: userId,
            detalles: `Nueva apelación creada por ${userId}. Motivo: ${motivo}`,
            datos: {
                motivo: nuevaApelacion
            }
        });

        await enviarNotificacionNuevaApelacion(usuario.nombre + ' ' + usuario.apellido, usuario.email, motivo);

        return res.status(201).json({
            ok: true,
            message: 'Apelación creada exitosamente'
        });
    } catch (error) {
        console.error('Error al crear la apelación:', error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                ok: false,
                message: 'Error de validación al crear la apelación.',
                details: error.errors
            });
        }
        
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor al procesar la apelación.'
        });
    }
};

export const subirFotoPerfil = async (req, res) => {
    try {
        const userId = req.userId;

        if (!req.file) {
            return res.status(400).json({ ok: false, message: 'No se ha subido ninguna imagen' });
        }

        // buscar al usuario actual para ver si ya tiene foto
        const usuario = await Usuario.findById(userId);
        if (!usuario) {
            return res.status(404).json({ ok: false, message: 'Usuario no encontrado' });
        }

        // si el usuario ya tiene una foto, eliminarla
        if (usuario.foto) {
            try {
                const nombreArr = usuario.foto.split('/');
                const nombre = nombreArr[nombreArr.length - 1];
                const [public_id_solo] = nombre.split('.');

                const fullPublicId = `servicios-encarnacion/usuarios/${public_id_solo}`;
                
                await cloudinary.uploader.destroy(fullPublicId);
            } catch (error) {
                console.log("Error al eliminar la imagen anterior, continuando con la subida:", error);
            }
        }

        // subir la imagen a Cloudinary
        const result = await uploadToCloudinary(req.file.buffer);

        // guardar la URL en el perfil del usuario
        usuario.foto = result.secure_url;
        await usuario.save();

        return res.status(200).json({
            ok: true,
            message: 'Foto de perfil actualizada',
            foto: usuario.foto
        });

    } catch (error) {
        console.error('Error en subirFotoPerfil:', error);
        return res.status(500).json({ ok: false, message: 'Error al procesar y subir la imagen' });
    }
};

export const eliminarFotoPerfil = async (req, res) => {
    try {
        const userId = req.userId;
        const usuario = await Usuario.findById(userId);

        if (!usuario) {
            return res.status(404).json({ ok: false, message: 'Usuario no encontrado' });
        }

        if (usuario.foto) {
            try {
                // extraer el public_id de la URL de Cloudinary
                const nombreArr = usuario.foto.split('/');
                const nombre = nombreArr[nombreArr.length - 1]; 
                const [public_id] = nombre.split('.');
                
                const fullPublicId = `servicios-encarnacion/usuarios/${public_id}`;
                
                await cloudinary.uploader.destroy(fullPublicId);
            } catch (error) {
                console.log("No se pudo eliminar de Cloudinary, pero seguiremos con la BD:", error);
            }
        }

        usuario.foto = ""; // se vacía el campo de la foto
        await usuario.save();

        return res.status(200).json({
            ok: true,
            message: 'Foto de perfil eliminada',
            foto: ""
        });

    } catch (error) {
        console.error('Error en eliminarFotoPerfil:', error);
        return res.status(500).json({ ok: false, message: 'Error al eliminar la foto' });
    }
};