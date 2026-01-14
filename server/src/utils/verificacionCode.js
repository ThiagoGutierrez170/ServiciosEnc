import crypto from 'crypto';

export const generarCodigoVerificacion = (email) => {
    //generar código numérico de 6 dígitos
    const codigoVerificacion = crypto.randomInt(100000, 999999).toString();

    //calcular fecha de expiracion (10 minutos desde ahora)
    const expiraEn = new Date(Date.now() + 10 * 60 * 1000); 

    // simular el envio de un email
    console.log(`Enviando al email: ${email}`); 
    console.log(`El codigo de verificacion es: ${codigoVerificacion}`);

    return { codigoVerificacion, expiraEn }; 
};