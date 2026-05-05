import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.PROD
    ? 'https://educonnect-backend-mb8p.onrender.com/api'
    : '/api');

if (import.meta.env.DEV) {
  console.log('API_BASE_URL:', API_BASE_URL);
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ec_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle responses
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ec_token');
      localStorage.removeItem('ec_user');
      // Only redirect if not already on an auth page
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login';
      }
    }
    // Surface the backend message if available, otherwise the raw error
    return Promise.reject(err.response?.data || { message: 'Unable to connect to server. Is the backend running?' });
  }
);

export default api;
