import {z} from 'zod';

export const reporteSchema = z.object({
    usuarioReporterId: 
        z.string({
            required_error: 'El ID del usuario que reporta es obligatorio',
        })
        .regex(objectIdRegex, 'El ID del usuario que reporta debe ser un objectId'),
    usuarioReportedId: 
        z.string({
            required_error: 'El ID del usuario que se reporta es obligatorio',
        })
        .regex(objectIdRegex, 'El ID del usuario que se reporta debe ser un objectId'),
    motivo: 
        z.string({
            required_error: 'El motivo es obligatorio'
        })
        .min(20, {message: 'El motivo debe tener al menos 20 caracteres'})
        .max(500, {message: 'El motivo no debe exceder los 500 caracteres'}),
});
