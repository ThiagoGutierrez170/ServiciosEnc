import express from 'express';
import { getAuditLogs, getLogById, traerDatosUsuario, bloquearDesbloquearUsuario, getApelaciones, responderApelacion } from '../controllers/audit.controller.js';
import { authMiddleware, isAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', authMiddleware, isAdmin, getAuditLogs);
router.get('/logs/:id', authMiddleware, isAdmin, getLogById);
router.get('/usuario/:id', authMiddleware, isAdmin, traerDatosUsuario);
router.put('/usuario/:id/bloquear-desbloquear', authMiddleware, isAdmin, bloquearDesbloquearUsuario);
router.get('/apelaciones', authMiddleware, isAdmin, getApelaciones);
router.put('/usuarios/:userId/apelaciones/:apelacionId', authMiddleware, isAdmin, responderApelacion);

export default router;