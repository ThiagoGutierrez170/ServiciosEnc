import { optional, z } from "zod";

const rubrosDisponibles = [
        'Electricista',
        'Mecánico',
        'Plomero',
        'Carpintero',
        'Pintor',
        'Albañil',
        'Jardinero',
];

const telefonoRegex = /^\d{10}$/;
const timeFormatRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;//formato de hora 24h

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
    if (data && data.coordenadas && data.coordenadas.length !== 2) {
        const [lon, lat] = data.coordenadas;
        const MIN_LON = -55.95;
        const MAX_LON = -55.75;
        const MIN_LAT = -27.35;
        const MAX_LAT = -27.25;
        if (lon < MIN_LON || lon > MAX_LON || lat < MIN_LAT || lat > MAX_LAT) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'La longitud y la latitud deben estar entre -180 y 180',
                path: ['coordenadas']
            });
        }
    }
});

export const crearProfesionalSchema = z.object({
        rubro:
            z.enum(rubrosDisponibles, {
                required_error: 'El rubro es obligatorio',
                invalid_type_error: 'El rubro no es válido'
            }),
        descripcion:
            z.string()
                .min(50, {
                        message: 'La descripción debe tener al menos 50 caracteres'
                })
                .max(500, {
                        message: 'La descripción no puede superar los 500 caracteres'
                })
                .trim(),
        telefono:
            z.string({invalid_type_error: 'El telefono no es válido'})
                .trim()
                .regex(telefonoRegex, 'El telefono debe tener 10 dígitos'),
        direccion:
            z.string()
                .min(1, {message: 'La dirección debe tener al menos 1 caracter'})
                .max(250, {message: 'La dirección no puede superar los 250 caracteres'})
                .trim(),
        coordenadas: coordenadasSchema,
});

//intervalos de tiempo
const IntervaloSchema = z.object({
    apertura: 
        z.string()
            .regex(timeFormatRegex, 'L debe ser un formato de hora 24h'),
    cierre:
        z.string()
            .regex(timeFormatRegex, 'El fin debe ser un formato de hora 24h'),
});

//horarios de un día
const DiaHorarioSchema = z.object({
    dia: 
        z.number()
            .int()
            .min(0)
            .max(6),
    estado:
        z.enum(['Cerrado', 'Abierto', '24h'], {
            required_error: 'El estado es obligatorio',
            invalid_type_error: 'El estado deber ser: Cerrado, Abierto o 24h'
        }),
    intervalos:
        z.array(IntervaloSchema)
            .default([])
            .optional(),
    
}).superRefine((data, ctx) => {
    //si esl estado es abierto, se requiere al menos un intervalo de apertura y cierre
    if (data.estado === 'Abierto'){
        if (!data.intervalos || data.intervalos.length === 0) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Si el estado es "Abierto", se requiere al menos un intervalo de apertura y cierre.',
                path: ['intervalos']
            });
        }
    //si el estado es Cerrado o 24h, no se requiere intervalos
    }
});

// Administración de horarios
export const administrarHorariosSchema = z.object({
    dias:
        z.array(z.number().int().min(0, 'Día inválido (0-6)').max(6, 'Día inválido (0-6)'))
            .min(1, 'Debe seleccionar al menos un día para modificar.'),
    estado:
        z.enum(['Cerrado', 'Abierto', '24h'], {
            required_error: 'El estado es obligatorio',
            invalid_type_error: 'El estado debe ser: Cerrado, Abierto o 24h'
        }),
    intervalos:
        z.array(IntervaloSchema)
            .optional() // Permitir que se omita en el request body
            .default([]), 
}).superRefine((data, ctx) => {
    // Si el estado es 'Abierto', se requiere al menos un intervalo
    if (data.estado === 'Abierto' && (!data.intervalos || data.intervalos.length === 0)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Si el estado es "Abierto", se requiere al menos un intervalo de apertura y cierre.',
            path: ['intervalos']
        });
    }
    // Si el estado es Cerrado o 24h, NO se permiten intervalos
    // Nota: Gracias al .default([]), data.intervalos siempre será un array aquí.
    if (data.estado !== 'Abierto' && data.intervalos.length > 0) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Si el estado es "${data.estado}", no se permiten intervalos.`,
            path: ['intervalos']
        });
    }
});
    
export const actualizarPerfilProfesionalSchema = crearProfesionalSchema.partial();