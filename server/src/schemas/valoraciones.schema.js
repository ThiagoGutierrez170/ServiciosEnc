import { z } from 'zod';

export const crearValoracionSchema = z.object({
    servicioId: 
        z.string({
                required_error: 'El ID del servicio es obligatorio'
            }),
    calificacion: 
        z.number({
            required_error: 'La calificación es obligatoria',
            invalid_type_error: 'La calificación debe ser un número entero entre 1 y 5'
        })
        .int()
        .min(1, {message: 'La calificación debe ser un número entero entre 1 y 5'})
        .max(5, {message: 'La calificación debe ser un número entero entre 1 y 5'}),
    comentario: 
        z.string({})
        .min(30, {message: 'El comentario debe tener al menos 30 caracteres'})
        .max(500, {message: 'El comentario no debe exceder los 500 caracteres'})
        .optional(),
});