import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// configuración del transporte (SMTP)
export const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587, 
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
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
    .then(() => console.log('Servidor de correos listo (Puerto 587)'))
    .catch((error) => console.error('Error conexión SMTP:', error));