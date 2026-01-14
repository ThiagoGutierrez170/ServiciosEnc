import  { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const MIN_LON = -55.95;
const MAX_LON = -55.75;
const MIN_LAT = -27.35; 
const MAX_LAT = -27.25; 

const noSpecialCharsRegex = /^[^<>"'{}\\]+$/;
const securityErrorMessage = "No se permiten caracteres especiales (<, >, comillas, llaves)";

const coordenadasSchema = z.object({
    type: 
        z.literal('Point')
            .optional(),
    coordenadas:
        z.tuple([
            z.number(). min(-180).max(180),
            z.number(). min(-90).max(90),
        ]).optional(),
}).optional().superRefine((data, ctx) => {
    if (data && data.coordenadas && data.coordenadas.length === 2) {
        const [lon, lat] = data.coordenadas;
        if (lon < MIN_LON || lon > MAX_LON || lat < MIN_LAT || lat > MAX_LAT) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'La ubicación seleccionada está fuera del área de cobertura permitida.',
                path: ['coordenadas']
            });
        }
    }
});

export const crearServicioSchema = z.object({
    profesionalId:
        z.string({
            required_error: 'El ID del profesional es obligatorio',
        })
            .regex(objectIdRegex, 'El ID del profesional debe ser un objectId'),
    descripcion:
        z.string({
            required_error: 'La descripción es obligatoria',
        })
            .min(50, {message: 'La descripción debe tener al menos 50 caracteres'})
            .max(500, {message: 'La descripción no puede superar los 500 caracteres'})
            .describe('Descripción del servicio solicitado')
            .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
    clienteDireccion:
        z.string({
            required_error: 'La dirección del cliente es obligatoria',
        })
            .min(20, {message: 'La dirección del cliente debe tener al menos 20 caracter'})
            .max(250, {message: 'La dirección del cliente no puede superar los 250 caracteres'})
            .describe('Dirección del cliente o del lugar donde se realizara el servicio')
            .regex(noSpecialCharsRegex, { message: securityErrorMessage })
            .optional(),
    coordenadas: coordenadasSchema,
    
    fechaHoraServicio: 
        z.coerce.date({
            required_error: "La fecha y hora es obligatoria",
            invalid_type_error: "Formato de fecha inválido"
        })
        // Que no sea una fecha pasada
        .refine((date) => date > new Date(), {
            message: "La fecha y hora seleccionada no puede estar en el pasado.",
        })
        // Que tenga al menos 1 hora de margen de tiempo
        .refine((date) => {
            const now = new Date();
            const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
            return date >= oneHourLater;
        }, {
            message: "El servicio debe programarse con al menos 1 hora de antelación para notificar al profesional."
        }),
});


export const responderServicioSchema = z.object({
    accion: 
        z.enum(['aceptada', 'rechazada'], {
            required_error: 'La acción es obligatoria',
            invalid_type_error: 'La acción debe ser "aceptada" o "rechazada"',
        }),
});

export const cancelarServicioSchema = z.object({
    motivo: 
        z.string({
            required_error: 'El motivo de cancelación es obligatorio',
            invalid_type_error: 'El motivo de cancelación es obligatorio', 
        })
            .min(10, {message: 'El motivo de cancelación debe tener al menos 20 caracteres'})
            .max(200, {message: 'El motivo de cancelación no puede superar los 500 caracteres'})
            .describe('Motivo de cancelación')
            .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
});
