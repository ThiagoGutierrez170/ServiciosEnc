import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import dns from 'dns';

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
    lookup: (hostname, options, callback) => {
        options.family = 4;
        dns.lookup(hostname, options, callback);
    },
    family: 4,

    connectionTimeout: 30000, 
    greetingTimeout: 30000,
    socketTimeout: 30000,

    tls: {
        rejectUnauthorized: false, // Evita bloqueos por certificados en el contenedor
        ciphers: 'SSLv3'
    },

    // logs de depuración
    debug: true,
    logger: true
});

transporter.verify()
    .then(() => console.log('SMTP Listo (Puerto 587 + IPv4 Forzado)'))
    .catch((error) => console.error('Error SMTP:', error.message));