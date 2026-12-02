import axios from 'axios';
import demoAdapter from './demoAdapter.js';

// Real MongoDB API is the default. Set VITE_DEMO_MODE=true only for the
// deliberately browser-only fallback; the visual UI remains unchanged either way.
const demoMode = import.meta.env.VITE_DEMO_MODE === 'true';
const api = axios.create({ baseURL: demoMode ? '/api' : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api'), ...(demoMode ? { adapter: demoAdapter } : {}) });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mmc_token');
  if (token && !demoMode) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(r => r, error => Promise.reject(new Error(error.response?.data?.message || error.message || 'Something went wrong.')));
export default api;
