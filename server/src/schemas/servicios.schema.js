import  { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const MIN_LON = -55.95;
const MAX_LON = -55.75;
const MIN_LAT = -27.35; 
const MAX_LAT = -27.25; 

const coordenadasSchema = z.object({
    type: 
        z.literal('Point')
            .optional(),
    coordenadas:
        z.tuple([
            z.number(). min(-180).max(180, {message: 'La longitud debe estar entre -180 y 180'}),
            z.number(). min(-90).max(90, {message: 'La latitud debe estar entre -90 y 90'}),
        ]).optional(),
}).optional().superRefine((data, ctx) => {
    if (data && data.coordenadas && data.coordenadas.length === 2) {
        const [lon, lat] = data.coordenadas;
        if (lon < MIN_LON || lon > MAX_LON || lat < MIN_LAT || lat > MAX_LAT) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'La longitud y la latitud deben estar entre -180 y 180',
                path: ['coordenadas']
            });
        }
    }
});

const ESTADOS_SERVICIO = [
    'pendiente',
    'aceptada',
    'finalizada',
    'rechazada',
    'cancelado',
];

export const crearServicioSchema = z.object({
    profesionalId:
        z.string({
            required_error: 'El ID del profesional es obligatorio',
        })
            .regex(objectIdRegex, 'El ID del profesional debe ser un objectId')
            .describe('El ID del profesional'),
    descripcion:
        z.string({
            required_error: 'La descripción es obligatoria',
        })
            .min(50, {message: 'La descripción debe tener al menos 50 caracteres'})
            .max(500, {message: 'La descripción no puede superar los 500 caracteres'})
            .describe('Descripción del servicio solicitado'),
    clienteDireccion:
        z.string({
            required_error: 'La dirección del cliente es obligatoria',
        })
            .min(20, {message: 'La dirección del cliente debe tener al menos 20 caracter'})
            .max(250, {message: 'La dirección del cliente no puede superar los 250 caracteres'})
            .describe('Dirección del cliente o del lugar donde se realizara el servicio')
            .optional(),
    coordenadas: coordenadasSchema,
    
    fechaHoraServicio:
        z.preprocess((data) => {
            if (typeof data === 'string') {
                const date = new Date(data);
                return isNaN(date.getTime()) ? undefined : date;
            }
            return undefined
        }, 
        z.date({
            required_error: 'La fecha y hora solicitada es obligatoria',
            invalid_type_error: 'La fecha y hora solicitada debe ser una fecha válida',
        }))
});


export const responderServicioSchema = z.object({
    accion: 
        z.enum(['aceptada', 'rechazada'], {
            required_error: 'La acción es obligatoria',
            invalid_type_error: 'La acción debe ser aceptar o rechazar',
        }),
});

export const cancelarServicioSchema = z.object({
    motivo: 
        z.string({
            required_error: 'El motivo de cancelación es obligatorio',
        })
            .min(20, {message: 'El motivo de cancelación debe tener al menos 20 caracteres'})
            .max(500, {message: 'El motivo de cancelación no puede superar los 500 caracteres'})
            .describe('Motivo de cancelación'),
});
