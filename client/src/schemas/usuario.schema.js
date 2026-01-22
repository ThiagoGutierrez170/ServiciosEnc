import { z } from 'zod';

const passwordComplexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&.,-]{8,}$/;

const noSpecialCharsRegex = /^[^<>"'{}\\]+$/;
const securityErrorMessage = "No se permiten caracteres especiales";

const calcularEdad = (fechaNacimientoString) => {
    const hoy = new Date();
    const fechaNac = new Date(fechaNacimientoString);
    let edad = hoy.getFullYear() - fechaNac.getFullYear();
    const mes = hoy.getMonth() - fechaNac.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNac.getDate())) {
        edad--;
    }
    return edad;
};

export const editarUsuarioSchema = z.object({
    nombre: 
        z.string({
            required_error: 'El nombre es obligatorio'
        })
        .min(3, { message: 'El nombre debe tener al menos 3 caracteres' })
        .max(50, { message: 'El nombre no debe exceder los 50 caracteres' })
        .regex(noSpecialCharsRegex, { message: securityErrorMessage })
        .optional(),
        
    apellido:
        z.string({
            required_error: 'El apellido es obligatorio'
        })
        .min(3, { message: 'El apellido debe tener al menos 3 caracteres' })
        .max(50, { message: 'El apellido no debe exceder los 50 caracteres' })
        .regex(noSpecialCharsRegex, { message: securityErrorMessage })
        .optional(),
    telefono:
        z.string({
            required_error: 'El telefono es obligatorio'
        })
        .min(10, {message: 'El telefono debe tener al menos 10 caracteres'})
        .max(10, {message: 'El telefono no debe exceder los 10 caracteres'})
        .regex(noSpecialCharsRegex, { message: securityErrorMessage })
        .optional(),
    fechaNacimiento: z.string()
        .refine((val) => {
            if (!val) return true;
            const edad = calcularEdad(val);
            return edad >= 18;
        }, { message: "Debes tener al menos 18 años." })
        .refine((val) => {
            if (!val) return true;
            const edad = calcularEdad(val);
            return edad <= 100;
        }, { message: "Fecha no válida." })
        .optional()
        .or(z.literal('')),

}).refine((data) => {
    return data.nombre !== undefined || data.apellido !== undefined || data.telefono !== undefined;
}, {
    message: 'Debe proporcionar al menos un campo para actualizar.',
    path: ['root'],
});

export const cambiarPasswordSchema = z.object({
    passwordActual: z.string({
        required_error: 'La contraseña actual es obligatoria'
    }).min(1, { message: 'La contraseña actual no puede estar vacía' }),

    newPassword: z.string({
        required_error: 'La nueva contraseña es obligatoria'
    })
    .min(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres' })
    .regex(passwordComplexityRegex,
        { message: 'La nueva contraseña debe contener al menos una letra mayúscula, una letra minúscula y un número.' }
    ),
    confirmar: z.string({
        required_error: 'Debes confirmar la contraseña'
    })
}).refine((data) => data.passwordActual !== data.newPassword, {
    message: "La nueva contraseña debe ser diferente a la actual.",
    path: ["newPassword"]
}).refine((data) => data.newPassword === data.confirmar, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmar"] 
});

export const crearApelacionSchema = z.object({
    motivo: z.string({
        required_error: 'El motivo de la apelación es obligatorio',
        invalid_type_error: 'El motivo debe ser un texto'
    })
    .min(10, { message: 'El motivo de la apelación debe tener al menos 10 caracteres' })
    .max(200, { message: 'El motivo de la apelación no debe exceder los 200 caracteres' })
    .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
});