import api from './api';

export const getStats = () => api.get('/dashboard/stats').then((r) => r.data.data.stats);
export const getTrends = () => api.get('/dashboard/trends').then((r) => r.data.data);
export const getRecent = () => api.get('/dashboard/recent').then((r) => r.data.data.items);
export const getLoginActivity = (params) =>
  api.get('/admin/login-activity', { params: Object.fromEntries(Object.entries(params).filter(([, v]) => v)) }).then((r) => r.data.data);
