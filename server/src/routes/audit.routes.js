import express from 'express';
import { getAuditLogs } from '../controllers/audit.controller.js';
import { authMiddleware, isAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', authMiddleware, isAdmin, getAuditLogs);

export default router;