import { Router } from 'express';
import { crearReporte, obtenerReportes, obtenerReportePorId, procesarReporte } from '../controllers/reportes.controller.js';
import { authMiddleware, isAdmin } from '../middlewares/auth.middleware.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { reporteSchema } from '../schemas/reporte.schema.js';

const router = Router();

router.post('/', authMiddleware, validateSchema(reporteSchema), crearReporte);
router.get('/', authMiddleware, isAdmin, obtenerReportes);
router.get('/:idReporte', authMiddleware, isAdmin, obtenerReportePorId);
router.put('/:idReporte/procesar', authMiddleware, isAdmin, procesarReporte);

export default router;