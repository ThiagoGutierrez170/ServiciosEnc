import axios from 'axios';

const rawUrl = import.meta.env.VITE_API_URL || '';

// Si la URL no empieza con http, le agregamos el protocolo manualmente
const formattedUrl = rawUrl.startsWith('http') 
    ? rawUrl 
    : `https://${rawUrl}`;

//se importa la variable de entorno VITE_API_URL o se usa '/api' por defecto
const API_BASE_URL = rawUrl ? `${formattedUrl}/api` : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      
      const requestUrl = error.config.url;

      if (requestUrl.includes('/auth/me')) {
        return Promise.reject(error);
      }

      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/registro') && currentPath !== '/') {
         window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export default api;