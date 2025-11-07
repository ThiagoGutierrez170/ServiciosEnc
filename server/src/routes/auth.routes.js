import { Router } from 'express';
import { register, login, logout, reenviarCodigo, actualizarEmail, verificarCuenta } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', register);
router.post('/login', login);
router.post('/logout', authMiddleware, logout);
router.post('/reenviar-codigo', authMiddleware, reenviarCodigo);
router.patch('/actualizar-email', authMiddleware, actualizarEmail);
router.post('/verificar-cuenta', authMiddleware, verificarCuenta);
export default router;