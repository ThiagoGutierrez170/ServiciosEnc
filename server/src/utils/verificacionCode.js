import crypto from 'crypto';

export const generarCodigoVerificacion = (email) => {
    // Generar código numérico de 6 dígitos
    const codigoVerificacion = crypto.randomInt(100000, 999999).toString();

    // CALCULAR EL TIEMPO DE EXPIRACIÓN Y CREAR UN OBJETO DATE
    const expiraEn = new Date(Date.now() + 10 * 60 * 1000); // <-- CLAVE: Usa new Date()

    // simular el envio de un email
    console.log(`Enviando al email: ${email}`); // Sintaxis corregida
    console.log(`El codigo de verificacion es: ${codigoVerificacion}`);

    // Devolver los nombres consistentes con la desestructuración que usarás en el controlador
    return { codigoVerificacion, expiraEn }; 
};