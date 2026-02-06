import  { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const MIN_LON = -55.90;
const MAX_LON = -55.75;
const MIN_LAT = -27.37;
const MAX_LAT = -27.25; 

const noSpecialCharsRegex = /^[^<>"'{}\\]+$/;
const securityErrorMessage = "No se permiten caracteres especiales";

const coordenadasSchema = z.object({
    type: z.literal('Point').optional(),
    coordinates: z.tuple([
        z.number().min(-180).max(180),
        z.number().min(-90).max(90),
    ])
}).nullable().optional();

export const crearServicioSchema = z.object({
    profesionalId: z.string({
        required_error: 'El ID del profesional es obligatorio',
    }).regex(objectIdRegex, 'El ID del profesional debe ser un objectId'),
    
    esDomicilio: z.boolean().optional().default(false),

    descripcion: z.string({ required_error: 'La descripción es obligatoria' })
        .min(10, {message: 'La descripción debe tener al menos 10 caracteres'})
        .max(500, {message: 'La descripción no puede superar los 500 caracteres'})
        .regex(noSpecialCharsRegex, { message: securityErrorMessage }),

    clienteDireccion: z.string()
        .trim()
        .max(250, {message: 'La dirección no puede superar los 250 caracteres'})
        .optional()
        .default(''), 

    coordenadas: coordenadasSchema,
    
    fechaHoraServicio: z.coerce.date({
        required_error: "La fecha y hora es obligatoria",
        invalid_type_error: "Formato de fecha inválido"
    })
})
.superRefine((data, ctx) => {
    // validar si es a domicilio
    if (data.esDomicilio === true) {
        if (!data.clienteDireccion || data.clienteDireccion.length < 6) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "La dirección es obligatoria (mínimo 6 letras).",
                path: ["clienteDireccion"]
            });
        } else if (!noSpecialCharsRegex.test(data.clienteDireccion)) {
             ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: securityErrorMessage,
                path: ["clienteDireccion"]
            });
        }

        if (!data.coordenadas || !data.coordenadas.coordinates) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Es obligatorio marcar la ubicación en el mapa.",
                path: ["coordenadas"]
            });
        }
    }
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
            .min(6, {message: 'El motivo de cancelación debe tener al menos 6 caracteres'})
            .max(200, {message: 'El motivo de cancelación no puede superar los 500 caracteres'})
            .describe('Motivo de cancelación')
            .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
});
