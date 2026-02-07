import {z} from 'zod';

// Regex para complejidad de contraseña: Mínimo 8 caracteres, al menos 1 mayúscula, 1 minúscula, 1 número y 1 símbolo.
const passwordComplexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&.,-]{8,}$/;

// Regex de "Lista Negra": Bloquea < > " ' { } \
// Esto previene inyección XSS básica y caracteres que podrían romper JSON o consultas.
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

export const registerSchema = z.object({
    nombre: 
        z.string({
            required_error: 'El nombre es obligatorio'
        })
        .min(3, {message: 'El nombre debe tener al menos 3 caracteres'})
        .max(50, {message: 'El nombre no debe exceder los 50 caracteres'})
        .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
    apellido:
        z.string({
            required_error: 'El apellido es obligatorio'
        })
        .min(3, {message: 'El apellido debe tener al menos 3 caracteres'})
        .max(50, {message: 'El apellido no debe exceder los 50 caracteres'})
        .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
    telefono:
        z.string({
            required_error: 'El telefono es obligatorio'
        })
        .min(10, {message: 'El telefono debe tener al menos 10 caracteres'})
        .max(10, {message: 'El telefono no debe exceder los 10 caracteres'})
        .regex(/^\d+$/, { message: 'El teléfono solo debe contener números' })
        .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
    email:
        z.string({
            required_error: 'El email es obligatorio'
        })
        .email('El formato del email es inválido')
        .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
    password:
        z.string({
            required_error: 'La contraseña es obligatoria'
        })
        .min(8, {message: 'La contraseña debe tener al menos 8 caracteres'})
        .regex(passwordComplexityRegex,
            {message: 'La contraseña debe contener al menos una letra mayúscula, una letra minúscula, un número y un símbolo'}
        ),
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
});

export const loginSchema = z.object({
    email: z.string({
            required_error: 'El email es obligatorio'
        })
        .email({ message: 'El email no es válido' })
        .regex(noSpecialCharsRegex, { message: "El email contiene caracteres peligrosos" }),

    password: z.string({
        required_error: 'La contraseña es obligatoria'
    }).min(1, { message: 'La contraseña no puede estar vacía' })
});

export const verificarCuentaSchema = z.object({
    codigoVerificacion: z.union([
        z.number({
            required_error: 'El código de verificación es obligatorio'
        })
        .int().positive(),
        z.string({
            required_error: 'El código de verificación es obligatorio'
        })
        .min(1, { message: 'El código no puede estar vacío' })
        .regex(noSpecialCharsRegex, { message: "El codigo contiene caracteres peligrosos" }),
    ])
});

export const actualizarEmailSchema = z.object({
    newEmail: z.string({
        required_error: 'El nuevo email es obligatorio'
    }).email({ message: 'El nuevo email no es válido' })
    .regex(noSpecialCharsRegex, { message: "El email contiene caracteres peligrosos" }),
});

export const recuperarPasswordSchema = z.object({
    email: z.string({
        required_error: 'El email es obligatorio'
    })
    .email('El formato del email es inválido')
    .regex(noSpecialCharsRegex, { message: securityErrorMessage }),
});

export const crearNuevaPasswordSchema = z.object({
    email: z.string({ 
        required_error: 'El email es obligatorio' 
    })
    .email('El formato del email es inválido'),
    
    codigoVerificacion: z.string({
        required_error: 'El código es obligatorio'
    })
    .length(6, { message: 'El código debe tener exactamente 6 caracteres' })
    .regex(/^\d+$/, { message: 'El código solo contiene números' }),

    newPassword: z.string({
        required_error: 'La nueva contraseña es obligatoria'
    })
    .min(8, { message: 'Mínimo 8 caracteres' })
    .regex(passwordComplexityRegex, { 
        message: 'La contraseña debe tener mayúscula, minúscula, número y símbolo' 
    }),

    confirmPassword: z.string({
        required_error: 'Debes confirmar la contraseña'
    })
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
});