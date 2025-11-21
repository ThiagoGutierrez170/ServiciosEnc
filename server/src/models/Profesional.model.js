import mongoose, { Schema, model } from 'mongoose';

const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/; //formato de hora 24h

const IntervaloSchema = new Schema({
    apertura:{
        type: String,
        required: [true, 'El inicio es obligatorio'],
        match: [timeRegex, 'El inicio debe ser un formato de hora 24h'],
    },
    cierre:{
        type: String,
        required: [true, 'El fin es obligatorio'],
        match: [timeRegex, 'El fin debe ser un formato de hora 24h'],
    },
}, { _id: false });

const DiaHorarioSchema = new Schema({
    dia: {
        type: Number,
        required: [true],
        min: 0,
        max: 6,
    },
    estado: {
        type: String,
        enum: ['Cerrado', 'Abierto', '24h'],
        default: 'Cerrado',
    },
    intervalos: {
        type: [IntervaloSchema],
        default: [],
    }
}, { _id: false });

DiaHorarioSchema.pre('validate', function(next) {
    // Si el estado es 'Cerrado' o '24h', se ignora/limpia el array de intervalos.
    if (this.estado !== 'Abierto') {
        this.intervalos = [];
    }
    next();
});

const ValoracionesSchema = new Schema({
    usuarioId: { //id del usuario que valora
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El usuario es obligatorio'],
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

const ProfesionalSchema = new Schema({
    usuarioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El ID del usuario es obligatorio'],
        unique: true, // Solo se puede haver un perfil profesional por usuario
    },
    estado: {
        type: String,
        enum: [ 'inactivo', 'activo' ],
        default: 'inactivo',
        required: true,
    },
    rubro: {
        type: String,
        enum: ['Electricista', 'Mecánico', 'Plomero', 'Carpintero', 'Pintor', 'Albañil', 'Jardinero'],
        required: true,
    },
    descripcion: {
        type: String,
        required: [true, 'La descripción es obligatoria'],
        trim: true,
        minlength: [50, 'La descripción debe tener al menos 50 caracteres'],
        maxlength: [500, 'La descripción no puede superar los 500 caracteres'],
    },
    horarios: {
        type: [DiaHorarioSchema],
        default: [],
    },  
    telefono: {
        type: String,
        trim: true,
    },
    direccion: { // direccion del local donde se encuentra el profesional, no es obligatorio. 
        type: String,
        trim: true,
    },
    coordenadas: { // ubicacion coordenadas, no es obligatorio
        type: {
            type: String,
            enum: ['Point'],
            required: false,
            default: undefined,
        },
        coordinates: {
            type: [Number],
            required: false,
            default: undefined,
        }
    },
    valoracionPromedio: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
    },
    valoracionesTotales: {
        type: Number,
        default: 0,
    },
    valoraciones: [ValoracionesSchema],
}, {timestamps: true});
/*
const ReservaSchema = new Schema({
    nombreCliente: {
        type: String,
        required: [true, 'El nombre del cliente es obligatorio'],
        trim: true,
    },
    fechaReserva: {
        type: Date,
        required: [true, 'La fecha de reserva es obligatoria'],
    },
    inicio: {
        type: String,
        required: [true, 'El inicio es obligatorio'],
    },
    fin: {
        type: String,
        required: [true, 'El fin es obligatorio'],
    },
}, {timestamps: true});
*/

export const Profesional = model('Profesional', ProfesionalSchema);

    