import { Router } from 'express';
import { register, login, logout, reenviarCodigo, actualizarEmail, verificarCuenta, recuperarPassword, crearNuevaPassword, getMe } from '../controllers/auth.controller.js';
import { authSimpleMiddleware } from '../middlewares/auth.middleware.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { registerSchema, loginSchema, verificarCuentaSchema, actualizarEmailSchema, crearNuevaPasswordSchema, recuperarPasswordSchema } from '../schemas/auth.schema.js';

const router = Router();

router.post('/',validateSchema(registerSchema), register);
router.post('/login', validateSchema(loginSchema), login);
router.post('/logout', authSimpleMiddleware, logout);
router.post('/reenviar-codigo', authSimpleMiddleware, reenviarCodigo);
router.patch('/actualizar-email', authSimpleMiddleware, validateSchema(actualizarEmailSchema), actualizarEmail);
router.post('/verificar-cuenta', authSimpleMiddleware, validateSchema(verificarCuentaSchema), verificarCuenta);
router.post('/recuperar-password', validateSchema(recuperarPasswordSchema), recuperarPassword);
router.post('/crear-nueva-password', validateSchema(crearNuevaPasswordSchema), crearNuevaPassword);
router.get('/me', authSimpleMiddleware, getMe);
export default router;