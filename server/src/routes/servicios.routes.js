import { Router } from 'express';
import { 
    crearServicio, 
    obtenerServiciosProfesional, 
    obtenerServiciosUsuario, 
    getDetalleServicio,
    responderServicio, 
    cancelarServicio,
    finalizarServicio,
} from '../controllers/servicios.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { crearServicioSchema, responderServicioSchema, cancelarServicioSchema } from '../schemas/servicios.schema.js';

const router = Router();

router.post('/', authMiddleware, validateSchema(crearServicioSchema), crearServicio);
router.get('/profesional', authMiddleware, obtenerServiciosProfesional);
router.get('/usuario', authMiddleware, obtenerServiciosUsuario);
router.get('/:idServicio', authMiddleware, getDetalleServicio);
router.patch('/cancelar/:idServicio', authMiddleware, validateSchema(cancelarServicioSchema), cancelarServicio);
router.patch('/finalizar/:idServicio', authMiddleware, finalizarServicio);
router.patch('/:idServicio', authMiddleware, validateSchema(responderServicioSchema), responderServicio);

export default router;