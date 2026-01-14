import mongoose, { Schema, model } from 'mongoose';

const ValoracionesSchema = new Schema({
    usuarioId: { //id del usuario que valora
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El usuario es obligatorio'],
    },
    profesionalId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Profesional',
        required: [true, 'El profesional es obligatorio'],
    },
    servicioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Servicios',
        required: [true, 'El servicio asociado es obligatorio']
    },
    calificacion: {
        type: Number,
        required: [true, 'La calificación es obligatoria'],
        min: [1, 'La calificación mínima es 1'],
        max: [5, 'La calificación máxima es 5'],
    },
    comentario: { //si la valoracion es <= 2, el comentario es obligatorio
        type: String,
        trim: true,
        maxlength: [300, 'El comentario no puede superar los 300 caracteres'],
    }
}, {timestamps: true});

ValoracionesSchema.index({ servicioId: 1 }, { unique: true });

export const Valoraciones = model('Valoraciones', ValoracionesSchema);