import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// configuración del transporte (SMTP)
export const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    family: 4,

    connectionTimeout: 30000, 
    greetingTimeout: 30000,

    tls: {
        rejectUnauthorized: false,
    },

    // logs de depuración
    debug: true,
    logger: true
});

transporter.verify()
    .then(() => console.log('Servicio Gmail Listo'))
    .catch((error) => console.error('Error verificando Gmail:', error.message));