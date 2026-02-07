import express from "express";
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import morgan from "morgan"; 
import conetDB from './config/Db.config.js';
import initAdmin from './config/initAdmin.config.js';

// Cargar variables de entorno
dotenv.config();

// configuración de CORS para permitir solicitudes desde el frontend para railway
const corsOptions = {
  origin: process.env.CLIENTE_URL || 'http://localhost:5000', 
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// iniciar aplicación express
const app = express();

// Respuestas en consola
app.use(morgan('dev'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors(corsOptions));
app.use(express.json());

// importar rutas
import authRoutes from './src/routes/auth.routes.js';
import usuarioRoutes from './src/routes/usuarios.routes.js';
import auditRoutes from './src/routes/audit.routes.js';
import profesionalRoutes from './src/routes/profresional.routes.js';
import serviciosRoutes from './src/routes/servicios.routes.js';
import reportesRoutes from './src/routes/reportes.routes.js';
import valoracionRoutes from './src/routes/valoraciones.routes.js';

//rutas de la aplicación
app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/profesionales", profesionalRoutes);
app.use("/api/servicios", serviciosRoutes);
app.use("/api/reportes", reportesRoutes);
app.use("/api/valoraciones", valoracionRoutes);


// Ruta de prueba (ruta raíz)
app.get('/', (req, res) => {
    res.send('Servidor Express funcionando sin base de datos.');
});

// Iniciar el servidor
conetDB().then(async () => {
    console.log('Conexión exitosa a la base de datos.');

    // Crear usuario administrador si no existe
    await initAdmin();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Servidor corriendo en el http://localhost:${PORT}`);
    });
}).catch((error) => {
    console.error('Error al inicializar el administrador:', error);
});