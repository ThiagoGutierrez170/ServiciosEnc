import { Usuario } from '../models/usuario.model.js'; 
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/jwt.js';
import { generarCodigoVerificacion } from '../utils/verificacionCode.js';

export const register = async (req, res) => {
    try {
        //traer datos de la peticion
        const { nombre, apellido, email, password, fechaNacimiento } = req.body;

        //verificar si todos los datos entan presentes
        if (!nombre || !apellido || !email || !password || !fechaNacimiento) {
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

        //verificar si la contraseña es valida
        if (password.length < 8) {
            return res.status(400).json({
                ok: false,
                message: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        /*
        //verificar si la contraseña es valida con parametros extra
        if (password.length < 8 || !/[A-Z]/.test(password) || !/\d/.test(password)) {
            return res.status(400).json({
                ok: false,
                message: 'La contraseña debe tener al menos 8 caracteres, incluyendo una letra mayúscula y un número.'
            });
        }
        */
        //encriptar la contraseña
        //const hashedPassword = await bcrypt.hash(password, 10);

        //generar codigo de verificacion
        const { codigoVerificacion, expiraEn } = generarCodigoVerificacion(email);

        //Crea el nuevo usuario
        const nuevoUsuario = new Usuario({
            nombre,
            apellido,
            email,
            password, 
            fechaNacimiento,
            codigoVerificacion,
            codigoVerificacionExpires: new Date(expiraEn),
            lastLogin: new Date(), //actualizar la fecha del ultimo login
        });

        // Guardar el usuario en la base de datos
        await nuevoUsuario.save();

        //Generar el token
        const token = await generateToken({ id: nuevoUsuario._id, rol: nuevoUsuario.rol });
        
        //enviar el token y el usuario a la cookie
        res.cookie('token', token);

        // enviar la respuesta
        return res.status(201).json({ 
            ok: true, 
            message: 'Usuario creado exitosamente',
            data: {
                token: token,
                usuario: nuevoUsuario._id,
                rol: nuevoUsuario.rol, 
                email: nuevoUsuario.email
            }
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
        
        //verificar si la contraseña es correcta
        const passwordCorrecto = await bcrypt.compare(password, usuario.password);
        if (!passwordCorrecto) {
            return res.status(400).json({
                ok: false,
                message: 'La contraseña o el usuario son incorrectos'
            });
        }

        //actualizar la fecha del ultimo login
        usuario.lastLogin = new Date();
        await usuario.save();

        //generar el token
        const token = await generateToken({ id: usuario._id, rol: usuario.rol });

        //enviar el token y el usuario a la cookie
        res.cookie('token', token);

        return res.status(200).json({ 
            ok: true, 
            message: 'Usuario autenticado exitosamente',
            data: { token }
        });
    } catch (error) {
        // Manejo de errores internos inesperados o de la base de datos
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

        usuario.codigoVerificacion = codigoVerificacion;
        usuario.codigoVerificacionExpires = expiraEn;
        await usuario.save();

        return res.status(200).json({
            ok: true,
            message: 'Codigo de verificacion enviado exitosamente',
            data: {
                codigoVerificacion,
                expiraEn,
            }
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

        //actualizar el email
        usuario.email = newEmail;
        usuario.codigoVerificacion = codigoVerificacion;
        usuario.codigoVerificacionExpires = expiraEn;
        usuario.estado = 'pendiente_validacion';

        await usuario.save();

        return res.status(200).json({
            ok: true,
            message: 'Email actualizado exitosamente',
            data: {
                email: newEmail,
                codigoVerificacion,
                expiraEn,
            }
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
             return res.status(200).json({ // Usamos 200 ya que no es un error de código, sino de estado.
                ok: true,
                message: 'Tu cuenta ya ha sido verificada y está activa.',
                data: {
                    email: usuario.email,
                    rol: usuario.rol,
                }
            });
        }

        // verificar el codigo de verificacion
        if (!codigoVerificacion){
            return res.status(400).json({
                ok: false,
                message: 'El codigo de verificacion es requerido'
            });
        }
        if (usuario.codigoVerificacion && usuario.codigoVerificacionExpires < Date.now()) {
            return res.status(400).json({
                ok: false,
                message: 'El codigo de verificacion ha expirado'
            });
        }
        if (usuario.codigoVerificacion !== String(codigoVerificacion)) { 
            return res.status(400).json({
                ok: false,
                message: 'El codigo de verificacion no coincide'
            });
        }
        usuario.estado = 'activo';
        usuario.codigoVerificacion = undefined;
        usuario.codigoVerificacionExpires = undefined;

        await usuario.save();

        return res.status(200).json({
            ok: true,
            message: 'Cuenta verificada exitosamente',
            data: {
                email: usuario.email,
                rol: usuario.rol,
            }
        });
    } catch (error) {
        console.error('Error al verificar la cuenta:', error);
        return res.status(500).json({
            ok: false,
            message: 'Error interno del servidor',
        });
    }
};
