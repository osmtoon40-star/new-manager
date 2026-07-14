import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (import.meta.env.DEV) {
      console.log('[api] Request:', config.method, config.url, config.headers && { ...config.headers, Authorization: config.headers.Authorization });
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error?.response?.data;
    if (data?.blocked) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('registered_employee');
      localStorage.removeItem('employee_tasks');
      window.location.href = '/login?blocked=true';
    }
    return Promise.reject(error);
  }
);

export default api;