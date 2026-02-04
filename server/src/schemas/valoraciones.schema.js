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
        .min(10, { message: 'El comentario debe tener al menos 10 caracteres' })
        .max(500, { message: 'El comentario no debe exceder los 500 caracteres' })
        .regex(noSpecialCharsRegex, { message: securityErrorMessage })
        .optional()
        .or(z.literal('')),
})
.superRefine((data, ctx) => {
    // si la calificación es 1 o 2, el comentario es obligatorio
    if (data.calificacion <= 2) {
        if (!data.comentario || data.comentario.length < 10) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Para calificaciones bajas (1 o 2 estrellas), debes escribir un comentario de al menos 10 caracteres.",
                path: ["comentario"]
            });
        }
    }
});