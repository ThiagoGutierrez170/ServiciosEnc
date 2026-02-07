import mongoose, { Schema, model } from 'mongoose';
import bcrypt from 'bcryptjs';

const BanderasSchema = new Schema({
    motivo: {
        type: String,
        required: [true, 'El motivo es obligatorio'],
    },
    estado: {
        type: String,
        enum: ['activa', 'desactiva', 'perdonada'],
        default: 'activa',
        required: true,
    }
}, {timestamps: true});

const ApelacionSchema = new Schema({
    estado: {
        type: String,
        enum: ['pendiente', 'aceptada', 'rechazada'],
        default: 'pendiente',
        required: true,
    },
    motivo: {
        type: String,
        required: [true, 'El motivo es obligatorio'],
    },
    resolucion: { // respuesta del administrador
        type: String, 
        default: null
    },
    fechaResolucion: {
        type: Date,
        default: null
    }  
}, {timestamps: true});

const UsuarioSchema = new Schema({
    rol: {
        type: String,
        enum: ['usuario', "profesional", 'admin'],
        default: 'usuario',
        required: true,
    },
    estado: {
        type: String,
        enum: ['pendiente_validacion','activo', 'bloqueado_temporal', 'bloqueado_permanente'],
        default: 'pendiente_validacion',
        required: true,
    },
    verificado: {
        type: Boolean,
        default: false,
    },
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        trim: true,
    },
    apellido: {
        type: String,
        required: [true, 'El apellido es obligatorio'],
        trim: true,
    },
    email: {
        type: String,
        required: [true, 'El email es obligatorio'],
        unique: true,
    },
    password: {
        type: String,
        required: true,
        trim: true,
        minlength: [8, 'La contraseña debe tener al menos 8 caracteres'],

    },
    telefono: {
        type: String,
        trim: true,
        required: [true, 'El telefono es obligatorio'],
    },
    fechaNacimiento: {
        type: Date,
        required: [true, 'La fecha de nacimiento es obligatoria'],
    },
    foto: {
        type: String,
        default: "" 
    },
    fechaDesbloqueo: {
        type: Date,
    },
    lastLogin: {
        type: Date
    },
    banderas: {
        type: [BanderasSchema],
        default: [],
    },
    apelaciones: {
        type: [ApelacionSchema],
        default: [],
    },
    codigoVerificacion: {
        type: String,
    }, 
    codigoVerificacionExpires: {
        type: Date,
    },

    loginAttempts: { // Contador de intentos fallidos de login
        type: Number,
        default: 0
    },
    verificationAttempts: { // Contador de intentos fallidos de código
        type: Number,
        default: 0
    },
    lockUntil: { // Fecha/Hora hasta la que el usuario está bloqueado (Temporal)
        type: Date,
        default: null
    },

}, {timestamps: true});

UsuarioSchema.pre('save', async function(next) {
    // CLAVE: Si la contraseña no se ha tocado, salta la encriptación.
    if (!this.isModified('password')) { 
        return next();
    }
    
    // Si la contraseña SÍ se modificó, procede a encriptar
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    
    next();
});

export const Usuario = model('Usuario', UsuarioSchema);
