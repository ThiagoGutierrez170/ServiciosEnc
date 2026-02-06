import { transporter } from '../../config/mailer.js';

export const enviarCorreoVerificacion = async (email, codigo, nombre) => {
    try {
        const info = await transporter.sendMail({
            from: `"Soporte Técnico" <${process.env.SMTP_USER}>`, 
            to: email, 
            subject: 'Verifica tu cuenta - Código de seguridad',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                    <h2 style="color: #2563EB; text-align: center;">Verificación de Cuenta</h2>
                    <p>Hola <strong>${nombre}</strong>,</p>
                    <p>Usa el siguiente código para validar tu identidad:</p>
                    
                    <div style="background-color: #f3f4f6; padding: 15px; text-align: center; border-radius: 5px; margin: 20px 0;">
                        <span style="font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #1f2937;">${codigo}</span>
                    </div>

                    <p>Este código expirará en 15 minutos.</p>
                    <p style="font-size: 12px; color: #6b7280; text-align: center;">Si no solicitaste este código, ignora este correo.</p>
                </div>
            `,
        }); 
        return true;
    } catch (error) {
        console.error('Error enviando email:', error);
        throw new Error('No se pudo enviar el correo de verificación.');
    }
};

export const enviarNotificacionNuevaSolicitud = async (emailProfesional, nombreProfesional, nombreCliente, fecha, descripcion) => {
    try {
        const mailOptions = {
            from: `"Notificaciones de Servicio" <${process.env.SMTP_USER}>`,
            to: emailProfesional,
            subject: 'Nueva Solicitud de Servicio Recibida',
            html: `
                <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                    <h2 style="color: #2563EB;">Hola ${nombreProfesional},</h2>
                    <p>¡Tienes una nueva solicitud de servicio!</p>
                    <hr style="border: 0; border-top: 1px solid #eee;">
                    <p><strong>Cliente:</strong> ${nombreCliente}</p>
                    <p><strong>Fecha solicitada:</strong> ${new Date(fecha).toLocaleString('es-PY', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    <p><strong>Detalle:</strong> ${descripcion}</p>
                    <hr style="border: 0; border-top: 1px solid #eee;">
                    <p style="font-size: 14px; color: #555;">Por favor, ingresa a la plataforma para aceptar o rechazar esta solicitud.</p>
                </div>
            `,
        };
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error enviando notificación de nueva solicitud:', error);
        return false;
    }
};

export const enviarNotificacionRespuestaSolicitud = async (emailCliente, nombreCliente, nombreProfesional, accion) => {
    try {
        const estadoTexto = accion === 'aceptada' ? 'Aceptada' : 'Rechazada';
        const color = accion === 'aceptada' ? '#16a34a' : '#d97706'; 

        const mailOptions = {
            from: `"Notificaciones de Servicio" <${process.env.SMTP_USER}>`,
            to: emailCliente,
            subject: `Tu solicitud ha sido ${estadoTexto}`,
            html: `
                <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                    <h2>Hola ${nombreCliente},</h2>
                    <p>El profesional <strong>${nombreProfesional}</strong> ha respondido a tu solicitud.</p>
                    <div style="text-align: center; margin: 20px 0;">
                        <h3 style="color: ${color}; border: 2px solid ${color}; display: inline-block; padding: 10px 20px; border-radius: 5px;">
                            La solicitud ha sido ${estadoTexto}
                        </h3>
                    </div>
                    <p>Revisa los detalles en tu historial de servicios.</p>
                </div>
            `,
        };
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error enviando notificación de respuesta:', error);
        return false;
    }
};

export const enviarNotificacionCancelacion = async (emailDestino, nombreDestino, nombreSolicitante, motivo) => {
    try {
        const mailOptions = {
            from: `"Alertas de Servicio" <${process.env.SMTP_USER}>`,
            to: emailDestino,
            subject: 'Un servicio agendado ha sido cancelado',
            html: `
                <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; border-left: 5px solid #f59e0b;">
                    <h2>Hola ${nombreDestino},</h2>
                    <p>Lamentamos informarte que el usuario <strong>${nombreSolicitante}</strong> ha cancelado el servicio programado.</p>
                    
                    <div style="background-color: #fff7ed; padding: 15px; border-radius: 5px; margin: 15px 0;">
                        <p style="margin: 0; font-weight: bold; color: #9a3412;">Motivo de cancelación:</p>
                        <p style="margin-top: 5px; font-style: italic;">"${motivo}"</p>
                    </div>
                    
                    <p style="font-size: 12px; color: #666;">Si crees que esto es un error, por favor contacta a soporte.</p>
                </div>
            `,
        };
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error enviando notificación de cancelación:', error);
        return false;
    }
};