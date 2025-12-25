import mongoose, { Schema, model } from 'mongoose';

const ServiciosSchema = new Schema({
    usuarioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El ID del usuario es obligatorio'],
    },
    profesionalId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Profesional',
        required: [true, 'El ID del profesional es obligatorio'],
    },
    estado: {
        type: String,
        enum: ['pendiente', 'aceptada', 'finalizada', 'rechazada', 'cancelado'],
        default: 'pendiente',
        required: true,
    },
    valorado: {
        type: Boolean,
        default: false,
    },
    descripcion: {
        type: String,
        required: [true, 'La descripción es obligatoria'],
        trim: true,
        minlength: [50, 'La descripción debe tener al menos 50 caracteres'],
        maxlength: [500, 'La descripción no puede superar los 500 caracteres'],
    },
    clienteDireccion: {
        type: String,
        trim: true,
        minlength: [20, 'La dirección del cliente debe tener al menos 20 caracter'],
        maxlength: [250, 'La dirección del cliente no puede superar los 250 caracteres'],
    },
    coordenadas: {
        type: {
            type: String,
            enum: ['Point'],
            default: undefined,
        },
        coordinates: {
            type: [Number],
            required: false,
            default: undefined,
        }
    },
    fechaHoraServicio: {
        type: Date,
        required: [true, 'La fecha de servicio es obligatoria'],
    },
    motivoCancelacion: {
        type: String,
        trim: true,
        minlength: [20, 'El motivo de cancelación debe tener al menos 20 caracteres'],
        maxlength: [500, 'El motivo de cancelación no puede superar los 500 caracteres'],
        default: undefined,
    },
    canceladoPor: { //usuario que realizo la cancelación (el cliente o el profesional)
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        default: undefined,
    }
}, {timestamps: true});

export const Servicios = model('Servicios', ServiciosSchema);