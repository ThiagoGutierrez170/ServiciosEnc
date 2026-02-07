import api from '../api.js';

const serviciosService = {
    crearServicio: (datos) => api.post('/servicios/', datos),

    obtenerServiciosProfesional: (params) => api.get('/servicios/profesional', { params }),

    obtenerServiciosUsuario: (params) => api.get('/servicios/usuario', { params }),

    getDetalleServicio: (id) => api.get(`/servicios/${id}`),

    responderServicio: (id, datos) => api.patch(`/servicios/${id}`, datos),

    cancelarServicio: (id, datos) => api.patch(`/servicios/cancelar/${id}`, datos),

    finalizarServicio: (id) => api.patch(`/servicios/finalizar/${id}`),

    valorarServicio: (datos) => api.post('/valoraciones/', datos),

    reportarServicio: (datos) => api.post('/reportes/', datos),
};

export default serviciosService;