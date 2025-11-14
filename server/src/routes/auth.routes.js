import { Router } from 'express';
import { register, login, logout, reenviarCodigo, actualizarEmail, verificarCuenta } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { registerSchema, loginSchema, verificarCuentaSchema, actualizarEmailSchema } from '../schemas/auth.schema.js';

const router = Router();

router.post('/',validateSchema(registerSchema), register);
router.post('/login', validateSchema(loginSchema), login);
router.post('/logout', authMiddleware, logout);
router.post('/reenviar-codigo', authMiddleware, reenviarCodigo);
router.patch('/actualizar-email', authMiddleware, validateSchema(actualizarEmailSchema), actualizarEmail);
router.post('/verificar-cuenta', authMiddleware, validateSchema(verificarCuentaSchema), verificarCuenta);
export default router;