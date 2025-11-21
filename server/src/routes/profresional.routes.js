import { Router } from 'express';
import { crearProfesional, administrarHorarios, obtenerHorarios, cambioEstadoProfesional } from '../controllers/profesional.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { crearProfesionalSchema, administrarHorariosSchema } from '../schemas/profesional.schema.js';


const router = Router();

router.post('/', authMiddleware, validateSchema(crearProfesionalSchema), crearProfesional);
router.patch('/horarios', authMiddleware, validateSchema(administrarHorariosSchema), administrarHorarios);
router.get('/horarios', authMiddleware, obtenerHorarios);
router.patch('/estado', authMiddleware, cambioEstadoProfesional);

export default router;