import axios from 'axios';
import { getLang, tr } from '../i18n/LangContext';

// Token: "eslab qolish" bo'lsa localStorage (30 kun), aks holda sessionStorage (brauzer yopilguncha)
export const tokenStore = {
  get() {
    try { return localStorage.getItem('token') || sessionStorage.getItem('token'); } catch { return null; }
  },
  set(token, remember) {
    try {
      this.clear();
      (remember ? localStorage : sessionStorage).setItem('token', token);
    } catch { /* */ }
  },
  clear() {
    try { localStorage.removeItem('token'); sessionStorage.removeItem('token'); } catch { /* */ }
  },
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Har bir so'rovga JWT token qo'shish
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers['Accept-Language'] = getLang(); // backend xatolari shu tilda qaytadi
  return config;
});

// 401 bo'lsa — sessiyani tugatish
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || '';
    const publicAuth = ['/auth/login', '/auth/google', '/auth/reset', '/auth/forgot', '/auth/register'].some((p) => url.includes(p));
    if (error.response?.status === 401 && !publicAuth && tokenStore.get()) {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

// Xatodan foydalanuvchiga ko'rsatiladigan matn
export const errorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === 'ECONNABORTED') return tr('common.timeout');
  if (!err.response) return tr('common.network');
  return tr('common.unexpected');
};

export const fieldErrors = (err) =>
  Object.fromEntries((err.response?.data?.errors || []).map((e) => [e.field, e.message]));

export const authApi = {
  config: () => api.get('/auth/config').then((r) => r.data),
  google: (credential, role) => api.post('/auth/google', { credential, role }).then((r) => r.data),
  forgot: (email) => api.post('/auth/forgot', { email }).then((r) => r.data),
  reset: (data) => api.post('/auth/reset', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  sessions: () => api.get('/auth/sessions').then((r) => r.data.sessions),
  revokeSession: (id) => api.delete(`/auth/sessions/${id}`).then((r) => r.data),
  revokeOthers: () => api.delete('/auth/sessions').then((r) => r.data),
  updateMeFull: (data) => api.put('/auth/me', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data.user),
  updateMe: (data) => api.put('/auth/me', data).then((r) => r.data.user),
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append('avatar', file);
    return api.post('/auth/me/avatar', fd).then((r) => r.data.user);
  },
  removeAvatar: () => api.delete('/auth/me/avatar').then((r) => r.data.user),
};

export const projectApi = {
  list: (params) => api.get('/projects', { params }).then((r) => r.data.projects),
  get: (id) => api.get(`/projects/${id}`).then((r) => r.data.project),
  create: (data) => api.post('/projects', data).then((r) => r.data.project),
  update: (id, data) => api.put(`/projects/${id}`, data).then((r) => r.data.project),
  remove: (id) => api.delete(`/projects/${id}`).then((r) => r.data),
  addMember: (id, email) => api.post(`/projects/${id}/members`, { email }).then((r) => r.data.project),
  removeMember: (id, userId) => api.delete(`/projects/${id}/members/${userId}`).then((r) => r.data.project),
};

const clean = (params = {}) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const taskApi = {
  list: (params) => api.get('/tasks', { params: clean(params) }).then((r) => r.data.tasks),
  get: (id) => api.get(`/tasks/${id}`).then((r) => r.data.task),
  create: (data) => api.post('/tasks', data).then((r) => r.data.task),
  update: (id, data) => api.put(`/tasks/${id}`, data).then((r) => r.data.task),
  setStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }).then((r) => r.data.task),
  remove: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),
};

export const statsApi = {
  stats: () => api.get('/stats').then((r) => r.data.stats),
  notifications: () => api.get('/notifications').then((r) => r.data.notifications),
};

export default api;

export const feedbackApi = {
  send: (data) => api.post('/feedback', data).then((r) => r.data),
};

export const listingApi = {
  list: (params) => api.get('/listings', { params: clean(params) }).then((r) => r.data),
  counts: () => api.get('/listings/counts').then((r) => r.data.counts),
  create: (data) => api.post('/listings', data).then((r) => r.data.item),
  update: (id, data) => api.put(`/listings/${id}`, data).then((r) => r.data.item),
  remove: (id) => api.delete(`/listings/${id}`).then((r) => r.data),
};
