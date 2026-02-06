import api from '../api.js';

export const authService = {
  registro: (datos) => api.post('/auth/', datos),

  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  reenviarCodigo: () =>
    api.post('/auth/reenviar-codigo'),

  verificarCuenta: (codigoVerificacion) =>
    api.post('/auth/verificar-cuenta', { codigoVerificacion }),

  actualizarEmail: (newEmail) =>
    api.patch('/auth/actualizar-email', { newEmail }),

  logout: () => api.post('/auth/logout'),

  recuperarPassword: (email) =>
    api.post('/auth/recuperar-password', { email }),

  crearNuevaPassword: (data) =>
    api.post('/auth/crear-nueva-password', data),
  
};