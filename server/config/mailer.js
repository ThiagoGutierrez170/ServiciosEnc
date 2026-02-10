import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 2525,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    tls: {
        rejectUnauthorized: false
    },
    connectionTimeout: 20000, 
    
    debug: true,
    logger: true
});

transporter.verify()
    .then(() => console.log('SMTP Brevo Listo (Puerto 2525)'))
    .catch((error) => console.error('Error SMTP Brevo:', error));