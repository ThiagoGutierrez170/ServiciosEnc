import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const noSpecialCharsRegex = /^[^<>"'{}\\]+$/;
const securityErrorMessage = "No se permiten caracteres especiales (<, >, comillas, llaves)";

export const crearValoracionSchema = z.object({
    servicioId: 
        z.string({
                required_error: 'El ID del servicio es obligatorio',
                invalid_type_error: 'El ID del servicio es obligatorio',
            })
            .regex(objectIdRegex, 'El ID del servicio debe ser un objectId'),
    calificacion: 
        z.number({
            required_error: 'La calificación es obligatoria',
            invalid_type_error: 'La calificación debe ser un número entero entre 1 y 5'
        })
        .int()
        .min(1, {message: 'La calificación debe ser un número entero entre 1 y 5'})
        .max(5, {message: 'La calificación debe ser un número entero entre 1 y 5'}),
    comentario: 
        z.string()
        .trim()
        .min(30, {message: 'El comentario debe tener al menos 30 caracteres'})
        .max(500, {message: 'El comentario no debe exceder los 500 caracteres'})
        .regex(noSpecialCharsRegex, { message: securityErrorMessage })
        .optional(),
});