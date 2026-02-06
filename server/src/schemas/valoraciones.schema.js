import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const noSpecialCharsRegex = /^[^<>"'{}\\]+$/;
const securityErrorMessage = "No se permiten caracteres especiales";

export const crearValoracionSchema = z.object({
    servicioId: z.string({
        required_error: 'El ID del servicio es obligatorio',
    }).regex(objectIdRegex, 'El ID del servicio debe ser un objectId'),

    calificacion: z.number({
        required_error: 'La calificación es obligatoria',
    })
    .int()
    .min(1, { message: 'La calificación debe ser entre 1 y 5' })
    .max(5, { message: 'La calificación debe ser entre 1 y 5' }),

    comentario: z.string()
        .trim()
        .max(500, { message: 'El comentario no debe exceder los 500 caracteres' })
        .optional()
        .default("") 
})
.superRefine((data, ctx) => {
    const { calificacion, comentario } = data;
    if (comentario.length > 0) {
        if (!noSpecialCharsRegex.test(comentario)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: securityErrorMessage,
                path: ["comentario"]
            });
        }
    }

    if (calificacion <= 2) {
        // mala calificación (1-2), el comentario es obligatorio
        if (comentario.length < 10) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Para calificaciones bajas (1 o 2 estrellas), debes escribir un comentario de al menos 10 caracteres explicativo.",
                path: ["comentario"]
            });
        }
    } else {
        // buena calificación (3-5) el comentario es opcional
        if (comentario.length > 0 && comentario.length < 5) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Tu comentario es muy corto. Escribe al menos 5 caracteres o déjalo vacío.",
                path: ["comentario"]
            });
        }
    }
});