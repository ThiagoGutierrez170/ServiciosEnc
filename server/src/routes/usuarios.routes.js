// usuario.routes.js
import { Router } from 'express';
import { getUsuarioPerfil, editarUsuario, eliminarUsuario, cambiarPassword, crearApelacion } from '../controllers/usuarios.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/perfil', authMiddleware, getUsuarioPerfil);
router.put('/perfil', authMiddleware, editarUsuario); 
router.put('/cambiar-password', authMiddleware, cambiarPassword);
router.delete('/perfil', authMiddleware, eliminarUsuario);
router.post('/apelacion', authMiddleware, crearApelacion);


export default router;