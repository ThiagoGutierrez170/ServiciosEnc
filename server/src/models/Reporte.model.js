import mongoose, { Schema, model } from 'mongoose';

const ReportesSchema = new Schema({
    usuarioReporterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El ID del usuario que reporta es obligatorio'],
    },
    usuarioReportedId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El ID del usuario que se reporta es obligatorio'],
    },
    servicioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Servicios',
        required: [true, 'El ID del servicio es obligatorio'],
    },
    motivo: {
        type: String,
        required: [true, 'El motivo es obligatorio'],
        minlength: [20, 'El motivo debe tener al menos 20 caracteres'],
        maxlength: [500, 'El motivo no puede superar los 500 caracteres'],
    },
    estado: {
        type: String,
        enum: ['pendiente', 'procesado'],
        default: 'pendiente',
        required: true,
    },
}, {timestamps: true});

export const Reportes = model('Reporte', ReportesSchema);
