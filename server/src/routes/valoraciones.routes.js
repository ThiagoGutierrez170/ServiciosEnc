import { Router } from 'express';
import { crearValoracion, /*obtenerValoraciones*/ } from '../controllers/Valoracion.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { crearValoracionSchema } from '../schemas/valoraciones.schema.js';

const router = Router();

router.post('/', authMiddleware, validateSchema(crearValoracionSchema), crearValoracion);
//router.get('/:id', authMiddleware, obtenerValoraciones);

export default router;