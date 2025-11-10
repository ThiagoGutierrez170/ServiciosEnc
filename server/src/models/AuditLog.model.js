import mongoose, { Schema, model } from 'mongoose';

const AuditLogSchema = new Schema({
    usu_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
    },
    accion: {
        type: String,
        required: true,
        enum: ['CREACION', 'ACTUALIZACION', 'ELIMINACION', 'SEGURIDAD', 'ERROR'],
    },
    entidad: {
        type: String,
        required: true,
    },
    objeto_id: {
        type: mongoose.Schema.Types.ObjectId
    },
    detalles: {
        type: String,
    },
    datos: {
        type: Schema.Types.Mixed,
        default: {}
    }
}, { timestamps: true });

export const AuditLog = model('AuditLog', AuditLogSchema);
