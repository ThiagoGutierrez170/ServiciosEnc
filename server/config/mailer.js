import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// configuración del transporte (SMTP)
export const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },

    tls: {
        rejectUnauthorized: false,
    },

    connectionTimeout: 30000, 
    greetingTimeout: 30000,

    // logs de depuración
    debug: true,
    logger: true
});

transporter.verify()
    .then(() => console.log('SMTP Gmail Listo (Modo Service)'))
    .catch((error) => console.error('Error SMTP:', error.message));