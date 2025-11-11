import express from 'express';
import { getAuditLogs, traerDatosUsuario, bloquearDesbloquearUsuario } from '../controllers/audit.controller.js';
import { authMiddleware, isAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', authMiddleware, isAdmin, getAuditLogs);
router.get('/usuario/:id', authMiddleware, isAdmin, traerDatosUsuario);
router.put('/usuario/:id/bloquear-desbloquear', authMiddleware, isAdmin, bloquearDesbloquearUsuario);

export default router;