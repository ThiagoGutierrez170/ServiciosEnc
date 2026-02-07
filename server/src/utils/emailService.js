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

export const enviarNotificacionBloqueo = async (emailUsuario, nombreUsuario, tipoBloqueo, motivo, fechaDesbloqueo = null) => {
    try {
        let titulo = '';
        let color = '';
        let mensajeDuracion = '';
        let mensajeIntro = '';

        // configuración según el tipo de acción
        switch (tipoBloqueo) {
            case 'permanente':
                titulo = 'Suspensión Permanente de Cuenta';
                color = '#DC2626';
                mensajeIntro = 'Te informamos que tu cuenta ha recibido una sanción permanente.';
                mensajeDuracion = `<p style="font-weight: bold; color: ${color};">Tu cuenta ha sido bloqueada permanentemente.</p>`;
                break;

            case 'desbloqueo':
                titulo = 'Cuenta Restaurada';
                color = '#16A34A';
                mensajeIntro = '¡Buenas noticias! Tu cuenta ha sido reactivada.';
                mensajeDuracion = `<p style="font-weight: bold; color: ${color};">Ya puedes acceder a todos los servicios de la plataforma.</p>`;
                break;

            case 'rechazo_apelacion':
                titulo = 'Actualización sobre tu Apelación';
                color = '#4B5563';
                mensajeIntro = 'Hemos revisado tu solicitud de apelación.';
                mensajeDuracion = `<p style="font-weight: bold;">El bloqueo de tu cuenta se mantiene vigente.</p>`;
                break;

            default: 
                titulo = 'Suspensión Temporal de Cuenta';
                color = '#D97706'; 
                mensajeIntro = 'Te informamos que tu cuenta ha sido suspendida temporalmente.';
                const fechaTexto = fechaDesbloqueo 
                    ? new Date(fechaDesbloqueo).toLocaleDateString('es-PY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                    : 'una fecha futura';
                mensajeDuracion = `<p>Tu cuenta estará suspendida hasta el: <strong>${fechaTexto}</strong>.</p>`;
                break;
        }

        const mailOptions = {
            from: `"Equipo de Seguridad" <${process.env.SMTP_USER}>`,
            to: emailUsuario,
            subject: `AVISO IMPORTANTE: ${titulo}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; border-top: 5px solid ${color};">
                    <h2 style="color: ${color}; margin-top: 0;">${titulo}</h2>
                    <p>Hola <strong>${nombreUsuario}</strong>,</p>
                    
                    <p>${mensajeIntro}</p>
                    
                    <div style="background-color: #f9fafb; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid ${color};">
                        <p style="margin: 0 0 10px 0; font-weight: bold; color: #374151;">Detalle / Motivo:</p>
                        <p style="margin: 0; font-style: italic; color: #4b5563;">"${motivo}"</p>
                    </div>

                    ${mensajeDuracion}

                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                    
                    <p style="font-size: 12px; color: #6b7280; text-align: center;">
                        Este es un mensaje automático del sistema de seguridad.
                    </p>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Notificación (${tipoBloqueo}) enviada a ${emailUsuario}`);
        return true;
    } catch (error) {
        console.error('Error enviando notificación de bloqueo:', error);
        return false;
    }
};

export const enviarNotificacionNuevaApelacion = async (nombreUsuario, emailUsuario, motivo) => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL;

        if (!adminEmail) {
            console.warn('ADVERTENCIA: No hay un email de administrador configurado en .env (ADMIN_EMAIL)');
            return false;
        }

        const mailOptions = {
            from: `"Sistema de Seguridad" <${process.env.SMTP_USER}>`,
            to: adminEmail, // se envía al administrador para que revise la apelación
            subject: 'Nueva Solicitud de Apelación Recibida',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; border-left: 5px solid #2563EB;">
                    <h2 style="color: #2563EB; margin-top: 0;">Nueva Apelación de Usuario</h2>
                    
                    <p>El usuario <strong>${nombreUsuario}</strong> (${emailUsuario}) ha solicitado una revisión de su bloqueo.</p>
                    
                    <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p style="margin: 0 0 5px 0; font-weight: bold; color: #374151;">Motivo de la apelación:</p>
                        <p style="margin: 0; font-style: italic; color: #4b5563;">"${motivo}"</p>
                    </div>

                    <p style="font-size: 14px;">Fecha de solicitud: ${new Date().toLocaleString('es-PY')}</p>
                    
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Notificación de apelación enviada al admin (${adminEmail})`);
        return true;
    } catch (error) {
        console.error('Error enviando notificación de apelación al admin:', error);
        return false;
    }
};