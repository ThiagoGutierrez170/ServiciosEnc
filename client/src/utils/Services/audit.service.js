import api from '../api.js';

export const auditService = {
    getLogs: (params) => api.get('/audit/', { params }),

    getLogById: (id) => api.get(`/audit/logs/${id}`),

    getUserData: (id) => api.get(`/audit/usuario/${id}`),

    blockUnblockUser: (id, data) => api.put(`/audit/usuario/${id}/bloquear-desbloquear`, data),

    getApelaciones: (params) => api.get('/audit/apelaciones', { params }),

    respondApelacion: (userId, apelacionId, data) =>
        api.put(`/audit/usuarios/${userId}/apelaciones/${apelacionId}`, data),

    //reportes
    getReportes: (params) => api.get('/reportes', { params }),

    getReporteById: (id) => api.get(`/reportes/${id}`),

    updateReporteStatus: (id) => api.put(`/reportes/${id}/procesar`),

};