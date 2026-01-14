import {z} from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const noSpecialCharsRegex = /^[^<>"'{}\\]+$/;
const securityErrorMessage = "No se permiten caracteres especiales (<, >, comillas, llaves)";

export const reporteSchema = z.object({
    servicioId: 
        z.string({
            required_error: 'El ID del servicio es obligatorio',
        })
        .regex(objectIdRegex, 'El ID del servicio debe ser válido'),
    motivo: 
        z.string({
            required_error: 'El motivo es obligatorio'
        })
        .min(20, {message: 'El motivo debe tener al menos 20 caracteres'})
        .max(500, {message: 'El motivo no debe exceder los 500 caracteres'})
        .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
});
