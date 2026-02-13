// ─── API Service ─────────────────────────────────────────────────
// Centralized Axios instance with JWT auth interceptor.
// Same pattern as PawsTrack and HYOW api.js files.
// ─────────────────────────────────────────────────────────────────

import axios from 'axios';

// In development, Vite proxy handles /api → localhost:5000.
// In production, VITE_API_URL points to Railway backend.
const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor: Attach JWT ─────────────────────────────
// Automatically adds the Authorization header to every request
// if a token exists in localStorage.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vs_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response Interceptor: Handle 401 ────────────────────────────
// If the server returns 401 (expired/invalid token), clear the
// stored auth and redirect to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('vs_token');
      localStorage.removeItem('vs_user');
      // Only redirect if not already on the auth page
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateMe: (data) => api.patch('/auth/me', data),
};

// ─── Poems API ───────────────────────────────────────────────────
export const poemsAPI = {
  getAll: (params) => api.get('/poems', { params }),
  getShowcase: (params) => api.get('/poems/showcase', { params }),
  getOne: (id) => api.get(`/poems/${id}`),
  create: (data) => api.post('/poems', data),
  update: (id, data) => api.put(`/poems/${id}`, data),
  delete: (id) => api.delete(`/poems/${id}`),
  getRevisions: (id) => api.get(`/poems/${id}/revisions`),
  toggleFavorite: (id) => api.patch(`/poems/${id}/favorite`),
  getStats: () => api.get('/poems/stats'),
};

// ─── Categories API ──────────────────────────────────────────────
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
};

export default api;
