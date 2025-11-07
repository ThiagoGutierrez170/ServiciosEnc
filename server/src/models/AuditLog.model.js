import mongoose, { Schema, model } from 'mongoose';

const AuditLogSchema = new Schema({
    usu_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
    },
    accion: {
        type: String,
        required: [true, 'La acción es obligatoria'],
        trim: true
    },
    entidad: {
        type: String,
        required: true,
    },
    objeto_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    detalles: {
        type: String,
    },
}, { timestamps: true });

export const AuditLog = model('AuditLog', AuditLogSchema);
