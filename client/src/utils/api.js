import axios from 'axios';

//se importa la variable de entorno VITE_API_URL o se usa '/api' por defecto
const API_BASE_URL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : '/api';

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
         window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;