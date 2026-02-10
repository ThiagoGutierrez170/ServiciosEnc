import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// configuración del transporte (SMTP)
export const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com', // smtp.gmail.com para Gmail
    port: process.env.SMTP_PORT || 465, 
    secure: true, 
    auth: {
        user: process.env.SMTP_USER, // el correo
        pass: process.env.SMTP_PASS, // la contraseña de aplicación
    },
    family: 4,

    connectionTimeout: 30000, 
    greetingTimeout: 30000,
    socketTimeout: 30000,

    tls: {
        rejectUnauthorized: false // Evita bloqueos por certificados en el contenedor
    },

    // logs de depuración
    debug: true,
    logger: true
});

transporter.verify()
    .then(() => console.log('Servidor de correos conectado correctamente (Puerto 465)'))
    .catch((error) => console.error('Error verificando conexión SMTP:', error));