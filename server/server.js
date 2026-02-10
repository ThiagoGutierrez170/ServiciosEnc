import express from "express";
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import morgan from "morgan"; 
import conetDB from './config/Db.config.js';
import initAdmin from './config/initAdmin.config.js';

// importar rutas
import authRoutes from './src/routes/auth.routes.js';
import usuarioRoutes from './src/routes/usuarios.routes.js';
import auditRoutes from './src/routes/audit.routes.js';
import profesionalRoutes from './src/routes/profresional.routes.js';
import serviciosRoutes from './src/routes/servicios.routes.js';
import reportesRoutes from './src/routes/reportes.routes.js';
import valoracionRoutes from './src/routes/valoraciones.routes.js';

// Cargar variables de entorno
dotenv.config();

// console.log para verificar que las variables de entorno se están cargando correctamente
console.log('--- CONFIGURACIÓN DE ENTORNO ---');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('CLIENTE_URL:', process.env.CLIENTE_URL);
console.log('--------------------------------');

// iniciar aplicación express
const app = express();

// Habilitar proxy
app.set('trust proxy', 1);

// Respuestas en consola
app.use(morgan('dev'));

const corsOptions = {
  origin: process.env.CLIENTE_URL || 'http://localhost:5000', // url del cliente React
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Middleware
app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors(corsOptions));

//rutas de la aplicación
app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/profesionales", profesionalRoutes);
app.use("/api/servicios", serviciosRoutes);
app.use("/api/reportes", reportesRoutes);
app.use("/api/valoraciones", valoracionRoutes);


app.get('/api/debug-config', (req, res) => {
    res.json({
        mensaje: "Estado de configuración",
        entorno: process.env.NODE_ENV,
        clienteUrl: process.env.CLIENTE_URL,
        protocoloSeguro: req.secure || req.headers['x-forwarded-proto'] === 'https',
        cookiesRecibidas: req.cookies ? Object.keys(req.cookies) : "Ninguna"
    });
});

// Iniciar el servidor
conetDB().then(async () => {
    console.log('Conexión exitosa a la base de datos.');

    // Crear usuario administrador si no existe
    await initAdmin();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Servidor corriendo en el puerto ${PORT}`);
    });
}).catch((error) => {
    console.error('Error al inicializar el administrador:', error);
});