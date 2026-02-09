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
    family: 4
});

// verificación de conexión
transporter.verify().then(() => {
    console.log('Listo para enviar correos');
}).catch((error) => {
    console.log('Error en la configuración de correo:', error);
});