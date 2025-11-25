import {z} from 'zod';

// Regex para complejidad de contraseña: Mínimo 8 caracteres, al menos 1 mayúscula, 1 minúscula, 1 número y 1 símbolo.
const passwordComplexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&\.\,-]{8,}$/;

export const registerSchema = z.object({ //nombre, apellido, email, password, fechaNacimiento
    nombre: 
        z.string({
            required_error: 'El nombre es obligatorio'
        })
        .min(3, {messaje: 'El nombre debe tener al menos 3 caracteres'})
        .max(50, {message: 'El nombre no debe exceder los 50 caracteres'}),
    apellido:
        z.string({
            required_error: 'El apellido es obligatorio'
        })
        .min(3, {message: 'El apellido debe tener al menos 3 caracteres'})
        .max(50, {message: 'El apellido no debe exceder los 50 caracteres'}),
    telefono:
        z.string({
            required_error: 'El telefono es obligatorio'
        })
        .min(10, {message: 'El telefono debe tener al menos 10 caracteres'})
        .max(10, {message: 'El telefono no debe exceder los 10 caracteres'}),
    email:
        z.string({
            required_error: 'El email es obligatorio'
        })
        .email('El formato del email es inválido'),
    password:
        z.string({
            required_error: 'La contraseña es obligatoria'
        })
        .min(8, {message: 'La contraseña debe tener al menos 8 caracteres'})
        .regex(passwordComplexityRegex,
            {message: 'La contraseña debe contener al menos una letra mayúscula, una letra minúscula, un número y un símbolo'}
        )
});

export const loginSchema = z.object({
    email: z.string({
        required_error: 'El email es obligatorio'
    }).email({ message: 'El email no es válido' }),

    password: z.string({
        required_error: 'La contraseña es obligatoria'
    }).min(1, { message: 'La contraseña no puede estar vacía' }),
});

export const verificarCuentaSchema = z.object({
    codigoVerificacion: z.union([
        z.number({
            required_error: 'El código de verificación es obligatorio'
        }).int().positive(),
        z.string({
            required_error: 'El código de verificación es obligatorio'
        }).min(1, { message: 'El código no puede estar vacío' })
    ])
});

export const actualizarEmailSchema = z.object({
    newEmail: z.string({
        required_error: 'El nuevo email es obligatorio'
    }).email({ message: 'El nuevo email no es válido' }),
});