import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// configuración del transporte (SMTP)
export const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com', // smtp.gmail.com para Gmail
    port: process.env.SMTP_PORT || 587, 
    secure: false, 
    auth: {
        user: process.env.SMTP_USER, // el correo
        pass: process.env.SMTP_PASS, // la contraseña de aplicación
    },
    family: 4,

    tls: {
        rejectUnauthorized: false // Ayuda si Railway tiene problemas con certificados
    },
    connectionTimeout: 10000, // 10 segundos máximo para intentar conectar
    greetingTimeout: 5000,
    socketTimeout: 10000
});