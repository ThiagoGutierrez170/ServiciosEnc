import api from "../api";

export const usuariosService = {
    getPerfil: () => api.get('/usuarios/perfil'),

    editarPerfil: (datos) => api.put('/usuarios/perfil', datos),

    cambiarPassword: (passwordActual, newPassword) => 
        api.put('/usuarios/cambiar-password', { passwordActual, newPassword }),

    eliminarPerfil: () => api.delete('/usuarios/perfil'),

    crearApelacion: (motivo) => api.post('/usuarios/apelacion', { motivo }),

    subirFoto: (archivo) => {
        const formData = new FormData();
        formData.append('foto', archivo);

        return api.post('/usuarios/subir-foto', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },

    eliminarFoto: () => api.delete('/usuarios/foto')
};