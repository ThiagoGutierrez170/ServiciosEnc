import jwt from 'jsonwebtoken';
import { Usuario } from '../models/Usuario.model.js';

const TOKEN_COOKIE_NAME = 'token'; 

export const authSimpleMiddleware = (req, res, next) => { 
    const token = req.cookies[TOKEN_COOKIE_NAME];

    if (!token) {
        return res.status(401).json({ 
            ok: false, 
            message: 'Acceso denegado. No se encontró token.' 
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        req.userRol = decoded.rol;
        
        // Continúa sin verificar estado
        next();
        
    } catch (error) {
        return res.status(401).json({ 
            ok: false, 
            message: 'Token no válido o expirado.' 
        });
    }
};

export const authMiddleware = async (req, res, next) => {
    // Obtener el token de la cookie
    const token = req.cookies[TOKEN_COOKIE_NAME];

    if (!token) {
        return res.status(401).json({ 
            ok: false, 
            message: 'Acceso denegado. No se encontró token.' 
        });
    }

    try {
        // Verificar el token y decodificar el payload
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Adjuntar el ID del usuario al request
        req.userId = decoded.id;
        req.userRol = decoded.rol;

        const usuario = await Usuario.findById(decoded.id);
        if (!usuario) {
            return res.status(401).json({ 
                ok: false, 
                message: 'Acceso denegado. Usuario no encontrado.' 
            });
        }

        //verivicar que el usuario haya sido verificado con el email
        if (usuario.verificado === false) { 
            return res.status(401).json({
                ok: false,
                message: 'El usuario no ha sido verificado.'
            });
        }
        
        // Continuar al siguiente controlador
        next();
        
    } catch (error) {
        // Token inválido o expirado
        return res.status(401).json({ 
            ok: false, 
            message: 'Token no válido o expirado.' 
        });
    }
};

export const isAdmin = (req, res, next) => {
    const userRol = req.userRol; 
    if (userRol !== 'admin') {
        return res.status(403).json({
            ok: false,
            message: 'No tienes permisos de administrador para acceder a esta ruta.'
        });
    }

    next();
};
