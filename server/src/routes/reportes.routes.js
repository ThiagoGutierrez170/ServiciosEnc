import { Router } from 'express';
import { crearReporte, obtenerReportes, obtenerReportePorId } from '../controllers/reportes.controller.js';
import { authMiddleware, isAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', authMiddleware, crearReporte);
router.get('/', authMiddleware, isAdmin, obtenerReportes);
router.get('/:id', authMiddleware, isAdmin, obtenerReportePorId);

export default router;