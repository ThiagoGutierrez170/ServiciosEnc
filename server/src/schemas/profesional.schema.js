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

const noSpecialCharsRegex = /^[^<>"'{}\\]+$/;
const securityErrorMessage = "No se permiten caracteres especiales (<, >, comillas, llaves)";

const coordenadasSchema = z.object({
    type: z.literal('Point').optional(),
    coordenadas: z.tuple([
        z.number({ invalid_type_error: 'La longitud debe ser un número' })
            .min(-180, 'Longitud fuera de rango')
            .max(180, 'Longitud fuera de rango'),
        z.number({ invalid_type_error: 'La latitud debe ser un número' })
            .min(-90, 'Latitud fuera de rango')
            .max(90, 'Latitud fuera de rango'),
    ], { invalid_type_error: 'Selecciona una ubicación válida en el mapa' }).optional(),
}).optional().superRefine((data, ctx) => {
    if (data?.coordenadas?.length === 2) {
        const [lon, lat] = data.coordenadas;
        
        // area de cobertura: Encarnación
        const MIN_LON = -55.95;
        const MAX_LON = -55.75;
        const MIN_LAT = -27.35;
        const MAX_LAT = -27.25;

        const fueraDeRango = lon < MIN_LON || lon > MAX_LON || lat < MIN_LAT || lat > MAX_LAT;

        if (fueraDeRango) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Lo sentimos, por ahora solo brindamos servicios dentro de la ciudad de Encarnación.',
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
                .trim()
                .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
        telefono:
            z.string({invalid_type_error: 'El telefono no es válido'})
                .trim()
                .regex(telefonoRegex, 'El telefono debe tener 10 dígitos'),
        direccion:
            z.string()
                .min(1, {message: 'La dirección debe tener al menos 1 caracter'})
                .max(250, {message: 'La dirección no puede superar los 250 caracteres'})
                .trim()
                .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
        coordenadas: coordenadasSchema,
});

//intervalos de tiempo
const IntervaloSchema = z.object({
    apertura: 
        z.string()
            .regex(timeFormatRegex, 'El inicio debe ser un formato de 24hs'),
    cierre:
        z.string()
            .regex(timeFormatRegex, 'El fin debe ser un formato de 24hs'),
});

// Administración de horarios
export const administrarHorariosSchema = z.object({
    dias:
        z.array(z.number().int().min(0, 'Día inválido (0-6)').max(6, 'Día inválido (0-6)'))
            .min(1, 'Debe seleccionar al menos un día para modificar.'),
    estado:
        z.enum(['Cerrado', 'Abierto'], {
            required_error: 'El estado es obligatorio',
            invalid_type_error: 'El estado debe ser: Cerrado o Abierto'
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
    // Si el estado es Cerrado, NO se permiten intervalos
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