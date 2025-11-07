import jwt from 'jsonwebtoken';

const TOKEN_COOKIE_NAME = 'token'; 

export const authMiddleware = (req, res, next) => {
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
