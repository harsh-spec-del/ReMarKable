import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');

const api = axios.create({ baseURL: API_BASE });

export const API_BASE_URL = API_BASE;
export default api;
