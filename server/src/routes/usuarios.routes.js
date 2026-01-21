import { Router } from 'express';
import { getUsuarioPerfil, editarUsuario, eliminarUsuario, cambiarPassword, crearApelacion, subirFotoPerfil, eliminarFotoPerfil } from '../controllers/usuarios.controller.js';
import { upload } from '../middlewares/upload.middleware.js';
import { authMiddleware, authSimpleMiddleware } from '../middlewares/auth.middleware.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { editarUsuarioSchema, cambiarPasswordSchema, crearApelacionSchema } from '../schemas/usuario.schema.js';

const router = Router();

router.get('/perfil', authMiddleware, getUsuarioPerfil);
router.put('/perfil', authMiddleware, validateSchema(editarUsuarioSchema), editarUsuario);
router.put('/cambiar-password', authMiddleware, validateSchema(cambiarPasswordSchema), cambiarPassword);
router.delete('/perfil', authSimpleMiddleware, eliminarUsuario);
router.post('/apelacion', authMiddleware, validateSchema(crearApelacionSchema), crearApelacion);
router.post('/subir-foto', authMiddleware, upload.single('foto'), subirFotoPerfil);
router.delete('/foto', authSimpleMiddleware, eliminarFotoPerfil);


export default router;