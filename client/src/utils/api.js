import axios from 'axios';

//se importa la variable de entorno VITE_API_URL o se usa '/api' por defecto
const API_BASE_URL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export default api;