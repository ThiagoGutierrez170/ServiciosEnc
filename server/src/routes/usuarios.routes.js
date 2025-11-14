// usuario.routes.js
import { Router } from 'express';
import { getUsuarioPerfil, editarUsuario, eliminarUsuario, cambiarPassword, crearApelacion } from '../controllers/usuarios.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { editarUsuarioSchema, cambiarPasswordSchema, crearApelacionSchema } from '../schemas/usuario.schema.js';

const router = Router();

router.get('/perfil', authMiddleware, getUsuarioPerfil);
router.put('/perfil', authMiddleware, validateSchema(editarUsuarioSchema), editarUsuario);
router.put('/cambiar-password', authMiddleware, validateSchema(cambiarPasswordSchema), cambiarPassword);
router.delete('/perfil', authMiddleware, eliminarUsuario);
router.post('/apelacion', authMiddleware, validateSchema(crearApelacionSchema), crearApelacion);


export default router;