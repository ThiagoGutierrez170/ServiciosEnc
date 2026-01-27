import api from '../api.js';

export const profesionalesService = {
    crearProfesional: (datos) => api.post('/profesionales/', datos),

    administrarHorarios: (datos) => api.patch(`/profesionales/horarios/`, datos),

    obtenerHorarios: () => api.get(`/profesionales/horarios/`),

    cambiarEstadoProfesional: () => api.patch(`/profesionales/estado/`),

    getPerfilProfesional: () => api.get('/profesionales/perfil'),

    actualizarPerfilProfesional: (datos) => api.patch('/profesionales/', datos),

    listarProfesionales: (params) => api.get('/profesionales/', {params}),

    visualizarProfesional: (id) => api.get(`/profesionales/${id}`),

    valoraciones: (id) => api.get(`/valoraciones/${id}`),
};