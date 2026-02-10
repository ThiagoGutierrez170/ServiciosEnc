import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    family: 4,
    tls: {
        rejectUnauthorized: false
    },
    connectionTimeout: 20000, 
    greetingTimeout: 20000,
    
    debug: true,
    logger: true
});

transporter.verify()
    .then(() => console.log('SMTP Brevo Listo (Puerto 465 SSL)'))
    .catch((error) => console.error('Error SMTP Brevo:', error.message));