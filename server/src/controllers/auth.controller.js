import { Usuario } from '../models/Usuario.model.js'; 
import { Servicios } from '../models/Servicio.model.js';
import { Profesional } from '../models/Profesional.model.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/jwt.js';
import { generarCodigoVerificacion } from '../utils/verificacionCode.js';
import { createLogEvent } from '../utils/auditLooger.js';
import { validarFechaNacimiento } from '../utils/dateValidacion.js';
import { enviarCorreoVerificacion } from '../utils/emailService.js';

const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5;
const LOCK_TIME_MS = parseInt(process.env.LOCK_TIME_MS) || 15 * 60 * 1000; // Lo fijo a 15 minutos
const MAX_VERIFICATION_ATTEMPTS = parseInt(process.env.MAX_VERIFICATION_ATTEMPTS) || 5;

export const register = async (req, res) => {
    try {
        //traer datos de la peticion
        const { nombre, apellido, telefono, email, password, fechaNacimiento } = req.body;

        //verificar si todos los datos entan presentes
        if (!nombre || !apellido || !telefono || !email || !password || !fechaNacimiento) {
            return res.status(400).json({
                ok: false,
                message: 'Datos requeridos no enviados'
            });
        }

        //verificar si el email ya esta registrado
        const usuario = await Usuario.findOne({ email });
        if (usuario) {
            return res.status(400).json({
                ok: false,
                message: 'El email ya esta registrado'
            });
        }

        //verificar si la fecha de nacimiento es valida
        if (!validarFechaNacimiento(fechaNacimiento)) {
            return res.status(400).json({
                ok: false,
                message: 'La fecha de nacimiento no es valida'
            });
        }

        //verificar si la contraseña es valida
        if (password.length < 8) {
            return res.status(400).json({
                ok: false,
                message: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        //generar codigo de verificacion
        const { codigoVerificacion, expiraEn } = generarCodigoVerificacion(email);

        await enviarCorreoVerificacion(email, codigoVerificacion, nombre);

        //Crea el nuevo usuario
        const nuevoUsuario = new Usuario({
            nombre,
            apellido,
            telefono,
            email,
            password, 
            fechaNacimiento,
            codigoVerificacion,
            codigoVerificacionExpires: new Date(expiraEn),
        });

        // Guardar el usuario en la base de datos
        await nuevoUsuario.save();

        await createLogEvent({
            actorId: nuevoUsuario._id,
            accion: 'CREACION',
            entidad: 'Usuario',
            objetoId: nuevoUsuario._id,
            detalles: 'usuario creado exitosamente',
            datos: {
                nombre: nuevoUsuario.nombre,
                apellido: nuevoUsuario.apellido,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol,
                fechaNacimiento: nuevoUsuario.fechaNacimiento
            }
        });

        //Generar el token
        const token = await generateToken({ id: nuevoUsuario._id, rol: nuevoUsuario.rol });
        
        //enviar el token y el usuario a la cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // true en Railway (HTTPS), false en local
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 2 * 60 * 60 * 1000 // 2 horas
        });

        // enviar la respuesta
        return res.status(201).json({ 
            ok: true, 
            message: 'Usuario creado exitosamente',
        });

    } catch (error) {
        // Manejo de errores internos inesperados o de la base de datos
        console.error('Error al guardar el usuario:', error);
        if (error.code === 11000) { 
             return res.status(400).json({ // Devuelve 400 y el mensaje de duplicidad
                ok: false,
                // Puedes usar un mensaje más amigable o detallado:
                message: 'El email ya esta registrado.'
            });
        }

        if (error.message === 'No se pudo enviar el correo de verificación.') {
            return res.status(500).json({ 
                ok: false, 
                message: 'Error al enviar el correo. Verifica que la dirección sea correcta.' 
            });
        }

        // Manejo de errores internos inesperados (si no es 11000)
        console.error('Error al guardar el usuario:', error);
        return res.status(500).json({ 
            ok: false, 
            message: 'Error interno del servidor'
        });
    }
};

export const login = async (req, res) => {
    try {
        const email = req.body.email ? req.body.email.trim() : null;
        const password = req.body.password ? req.body.password.trim() : null;

        //verificar si todos los datos son presentes
        if (!email || !password) {
            return res.status(400).json({
                ok: false,
                message: 'Datos requeridos no enviados'
            });
        }

        //verificar si el email existe
        const usuario = await Usuario.findOne({ email });
        if (!usuario) {
            return res.status(400).json({
                ok: false,
                message: 'La contraseña o el usuario son incorrectos'
            });
        }
        //verificar si el usuario esta bloqueado por intentos fallidos
        if (usuario.lockUntil && usuario.lockUntil > new Date()) {
            await createLogEvent({ 
                actorId: usuario._id,
                accion: 'SEGURIDAD',
                entidad: 'Usuario',
                objetoId: usuario._id,
                detalles: `Cuenta bloqueada por 15 minutos por alcanzar el máximo de intentos de login (${MAX_LOGIN_ATTEMPTS})`,
                datos: { email: usuario.email, lockUntil: usuario.lockUntil }
            });
            return res.status(429).json({ // 429 código de error de rate limiting
                ok: false,
                message: `Demasiados intentos. Cuenta bloqueada por 15 minutos.`,
            });
        }
        //verificar si la contraseña es correcta
        const passwordCorrecto = await bcrypt.compare(password, usuario.password);
        if (!passwordCorrecto) {
            // Incrementar el contador de intentos fallidos
            usuario.loginAttempts += 1;
            if (usuario.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
                usuario.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
                usuario.loginAttempts = 0; // Resetear el contador
                await usuario.save(); // Guardar el bloqueo y el intento fallido
                return res.status(429).json({
                    ok: false,
                    message: `Máximo de intentos alcanzado. Cuenta bloqueada por 15 minutos.`
                });
            }
            await usuario.save(); // Guardar el intento fallido
            await createLogEvent({ 
                accion: 'SEGURIDAD',
                entidad: 'Usuario',
                objetoId: usuario._id,
                detalles: `Contraseña incorrecta. Intentos fallidos: ${usuario.loginAttempts}`,
                datos: { email: usuario.email }
            });
            return res.status(400).json({
                ok: false,
                message: 'La contraseña o el usuario son incorrectos'
            });
        }

        let infoSancion = null;

        if (usuario.estado === 'bloqueado_permanente') {
            infoSancion = {
                activo: true,
                tipo: 'permanente',
                message: 'el usuario está bloqueada permanentemente'
            }
        } else if (usuario.estado === 'bloqueado_temporal' && usuario.fechaDesbloqueo) {
            const ahora = new Date();
            if (usuario.fechaDesbloqueo > ahora) {
                infoSancion = {
                    activo: true,
                    tipo: 'temporal',
                    fechaFin: usuario.fechaDesbloqueo,
                    message: `Tu cuenta está restringida hasta el ${usuario.fechaDesbloqueo.toLocaleString()}.`
                };
            } else {
                usuario.estado = 'activo';
                usuario.fechaDesbloqueo = null;
                await usuario.save();

                infoSancion = {
                    activo: false,
                    tipo: 'desbloqueado_recientemente',
                    message: 'El tiempo de tu sanción ha finalizado.'
                };

                await createLogEvent({
                    actorId: usuario._id,
                    accion: 'SEGURIDAD',
                    entidad: 'Usuario',
                    objetoId: usuario._id,
                    detalles: 'Usuario desbloqueado recientemente',
                });
            };
        }

        usuario.loginAttempts = 0; // Resetear el contador de intentos fallidos
        usuario.lockUntil = null; // Borrar el bloqueo temporal
        usuario.lastLogin = new Date(); // Actualizar la fecha del último login
        await usuario.save();

        await createLogEvent({
            actorId: usuario._id,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: 'Inicio de sesión exitoso',
            datos: { lastLogin: usuario.lastLogin, lockUntil: usuario.lockUntil }
        });

        // Generar el token
        const token = await generateToken({ id: usuario._id, rol: usuario.rol });

        // Enviar el token y el usuario a la cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // true en Railway (HTTPS), false en local
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 2 * 60 * 60 * 1000 // 2 horas
        });

        return res.status(200).json({ 
            ok: true, 
            message: 'Usuario autenticado exitosamente',
        });
    } catch (error) {
        return res.status(500).json({ 
            ok: false, 
            message: 'Error interno del servidor',
            detalles: error.message
        });
    }
};

export const logout = (req, res) => {
    try {
        // 1. Limpiar o eliminar la cookie que contiene el JWT
        res.clearCookie('token'); 
        
        // 2. Enviar respuesta exitosa
        return res.status(200).json({ 
            ok: true, 
            message: 'Sesión cerrada exitosamente.' 
        });

    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        return res.status(500).json({ 
            ok: false, 
            message: 'Error interno del servidor al cerrar sesión' 
        });
    }
};
        
export const reenviarCodigo = async (req, res) => {
    try {
        const userId = req.userId;

        const usuario = await Usuario.findById(userId);

        if (!usuario) {
            return res.status(400).json({
                ok: false,
                message: 'El usuario no existe'
            });
        }

        if (usuario.estado !== 'pendiente_validacion') {
            return res.status(400).json({
                ok: false,
                message: 'Tu cuenta ya está activa, no se puede reenviar el código.'
            });
        }

        // generar y enviar el codigo de verificacion
        const { codigoVerificacion, expiraEn } = generarCodigoVerificacion(usuario.email);

        await enviarCorreoVerificacion(usuario.email, codigoVerificacion, usuario.nombre);

        usuario.codigoVerificacion = codigoVerificacion;
        usuario.codigoVerificacionExpires = expiraEn;
        usuario.verificationAttempts = 0; // Resetear el contador de intentos fallidos
        await usuario.save();

        return res.status(200).json({
            ok: true,
            message: 'Codigo de verificacion enviado exitosamente',
            //data: {codigoVerificacion, expiraEn,}
        });
    } catch (error) {
        console.error('Error al enviar el codigo de verificacion:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor',
        });
    }
};


export const actualizarEmail = async (req, res) => {
    try {
        const userId = req.userId;
        const { newEmail } = req.body;

        // validar el nuevo email
        if (!newEmail) {
            return res.status(400).json({
                ok: false,
                message: 'El nuevo email no puede ser vacío'
            });
        }

        // buscar el usuario
        const usuario = await Usuario.findOne({ _id: userId});
        
        if (!usuario) {
            return res.status(400).json({
                ok: false,
                message: 'El usuario no existe'
            });
        }

        //verificar si el email ya esta registrado
        const emailExistente = await Usuario.findOne({ email: newEmail });
        if (emailExistente) {
            return res.status(400).json({
                ok: false,
                message: 'El email ya esta registrado'
            });
        }

        // generar y enviar nuevo codigo de verificacion
        const { codigoVerificacion, expiraEn } = generarCodigoVerificacion(newEmail);

        await enviarCorreoVerificacion(newEmail, codigoVerificacion, usuario.nombre);

        await createLogEvent({
            actorId: usuario._id,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: 'Actualización de email exitosa.',
            datos: { emailAnterior: usuario.email, emailNuevo: newEmail }
        });

        //actualizar el email
        usuario.email = newEmail;
        usuario.codigoVerificacion = codigoVerificacion;
        usuario.codigoVerificacionExpires = expiraEn;
        usuario.verificado = false;
        usuario.estado = 'pendiente_validacion';
        usuario.verificationAttempts = 0;

        await usuario.save();

        return res.status(200).json({
            ok: true,
            message: 'Email actualizado exitosamente',
        });
    } catch (error) {
        console.error('Error al actualizar el email:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor',
        });
    }
};

export const verificarCuenta = async (req, res) => {
    try {
        const userId = req.userId;
        const { codigoVerificacion } = req.body;

        // buscar el usuario
        const usuario = await Usuario.findById(userId);

        if (!usuario) {
            return res.status(400).json({
                ok: false,
                message: 'El usuario no existe'
            });
        }

        if (usuario.estado === 'activo') {
             return res.status(200).json({
                ok: true,
                message: 'Tu cuenta ya ha sido verificada y está activa.',
            });
        }

        // verificar el codigo de verificacion
        if (!codigoVerificacion){
            return res.status(400).json({
                ok: false,
                message: 'El codigo de verificacion es requerido'
            });
        }

        if (usuario.codigoVerificacion && usuario.codigoVerificacionExpires) {
            const ahora = new Date();
            const expiracion = new Date(usuario.codigoVerificacionExpires);

            if (ahora > expiracion) {
                return res.status(400).json({
                    ok: false,
                    message: 'El código de verificación ha expirado. Por favor, solicita uno nuevo.'
                });
            }
        }

        // Verificar si el usuario ha superado el límite de intentos de código
        if (usuario.verificationAttempts >= MAX_VERIFICATION_ATTEMPTS) {
            await createLogEvent({
                actorId: usuario._id,
                accion: 'SEGURIDAD',
                entidad: 'Usuario',
                objetoId: usuario._id,
                detalles: 'Máximo de intentos de código alcanzado'
            });
            return res.status(429).json({
                ok: false,
                message: 'Máximo de intentos de código alcanzado. Solicita un nuevo código.'
            });
        }

        if (usuario.codigoVerificacion !== String(codigoVerificacion)) { 
            // Incrementar el contador de intentos fallidos
            usuario.verificationAttempts += 1;
            await usuario.save();

            const intentosRestantes = MAX_VERIFICATION_ATTEMPTS - usuario.verificationAttempts;

            if (intentosRestantes <= 0) {
                 return res.status(429).json({
                    ok: false,
                    message: `Máximo de intentos de código alcanzado. Solicita un nuevo código.`
                });
            }

            return res.status(400).json({
                ok: false,
                message: `El código de verificación no coincide. Intentos restantes: ${intentosRestantes}`
            });
        }

        usuario.estado = 'activo';
        usuario.verificado = true;
        usuario.codigoVerificacion = undefined;
        usuario.codigoVerificacionExpires = undefined;
        usuario.verificationAttempts = 0; // Resetear el contador de intentos fallidos

        await usuario.save();
        // Guardar el evento de validación exitosa
        await createLogEvent({
            actorId: usuario._id,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: 'valicación de cuenta exitosa.'
        });

        return res.status(200).json({
            ok: true,
            message: 'Cuenta verificada exitosamente',
        });
    } catch (error) {
        console.error('Error al verificar la cuenta:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor',
        });
    }
};

export const recuperarPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ ok: false, message: 'El email es requerido' });
        }

        const usuario = await Usuario.findOne({ email });
        
        if (!usuario) {
            return res.status(400).json({ ok: false, message: 'El usuario no existe' });
        }

        const { codigoVerificacion, expiraEn } = generarCodigoVerificacion(email);

        try {
            await enviarCorreoVerificacion(email, codigoVerificacion, usuario.nombre);
        } catch (emailError) {
            console.error('Fallo al enviar correo de recuperación:', emailError);
            return res.status(500).json({ 
                ok: false, 
                message: 'No se pudo enviar el correo de recuperación.' 
            });
        }

        usuario.codigoVerificacion = codigoVerificacion;
        usuario.codigoVerificacionExpires = expiraEn;
        usuario.verificationAttempts = 0;

        await usuario.save();

        await createLogEvent({
            actorId: usuario._id,
            accion: 'SEGURIDAD',
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: 'Solicitud de recuperación de contraseña enviada.',
            datos: { email: usuario.email }
        });

        return res.status(200).json({
            ok: true,
            message: 'Código de recuperación enviado a tu correo.',
        });

    } catch (error) {
        console.error('Error en recuperarPassword:', error);
        return res.status(500).json({ ok: false, message: 'Error interno del servidor' });
    }
};

export const crearNuevaPassword = async (req, res) => {
    try {
        const { email, codigoVerificacion, newPassword } = req.body;

        if (!email || !codigoVerificacion || !newPassword) {
            return res.status(400).json({ 
                ok: false, 
                message: 'Todos los datos son requeridos' 
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ 
                ok: false, 
                message: 'La contraseña debe tener al menos 8 caracteres' 
            });
        }

        const usuario = await Usuario.findOne({ email });
        if (!usuario) {
            return res.status(400).json({ 
                ok: false, 
                message: 'El usuario no existe' 
            });
        }

        // verificar expiración
        if (usuario.codigoVerificacionExpires && new Date() > usuario.codigoVerificacionExpires) {
            return res.status(400).json({ ok: false, message: 'El código ha expirado. Solicita uno nuevo.' });
        }

        // verificar límite de intentos
        if (usuario.verificationAttempts >= MAX_VERIFICATION_ATTEMPTS) {
            return res.status(429).json({ ok: false, message: 'Demasiados intentos fallidos. Solicita un nuevo código.' });
        }

        // verificar coincidencia del código
        if (usuario.codigoVerificacion !== String(codigoVerificacion)) {
            usuario.verificationAttempts += 1;
            await usuario.save();
            
            const intentosRestantes = MAX_VERIFICATION_ATTEMPTS - usuario.verificationAttempts;
            return res.status(400).json({ 
                ok: false, 
                message: `Código incorrecto. Intentos restantes: ${intentosRestantes}` 
            });
        }

        usuario.password = newPassword; 
        
        //se limpia la base de datos de los campos de verificación
        usuario.codigoVerificacion = undefined;
        usuario.codigoVerificacionExpires = undefined;
        usuario.verificationAttempts = 0;
        usuario.loginAttempts = 0;
        usuario.lockUntil = null;

        await usuario.save();

        await createLogEvent({
            actorId: usuario._id,
            accion: 'ACTUALIZACION',
            entidad: 'Usuario',
            objetoId: usuario._id,
            detalles: 'Contraseña restablecida exitosamente mediante código.',
        });

        return res.status(200).json({
            ok: true,
            message: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.',
        });

    } catch (error) {
        console.error('Error en crearNuevaPassword:', error);
        return res.status(500).json({ ok: false, message: 'Error interno del servidor' });
    }
};

export const getMe = async (req, res) => {
    try {
        const userDoc = await Usuario.findById(req.userId).select(
            '_id nombre apellido email rol verificado estado'
        );

        if (!userDoc) {
            return res.status(401).json({ message: 'No autenticado' });
        }

        const user = userDoc.toObject();

        const realizoServicios = await Servicios.exists({ usuarioId: user._id });
        user.historico = !!realizoServicios;

        //buscar si tiene servicios aceptados como cliente
        const tieneServiciosAceptados = await Servicios.exists({ 
            usuarioId: user._id, 
            estado: 'aceptada' 
        });
        
        user.tieneServiciosAceptados = !!tieneServiciosAceptados; 

        //buscar si tiene solicitudes pendientes como profesional
        const perfilProfesional = await Profesional.findOne({ usuarioId: user._id });
        if (perfilProfesional) {

            user.profesionalId = perfilProfesional._id;

            const recibioServicios = await Servicios.exists({ 
                profesionalId: perfilProfesional._id,
            });

            if (recibioServicios) {
                user.historico = true;
            }

            const tieneSolicitudesPendientes = await Servicios.exists({ 
                profesionalId: perfilProfesional._id,
                estado: 'pendiente' 
            });
            
            user.tieneSolicitudesPendientes = !!tieneSolicitudesPendientes;
            
        } else {
            user.profesionalId = null;
            user.tieneSolicitudesPendientes = false;
        }
        
        res.json({
            ok: true,
            user
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ ok: false, message: 'Error al obtener datos del usuario' });
    }
};
