import api from './api';

export const login = (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data.data);
export const fetchMe = () => api.get('/auth/me').then((r) => r.data.data);
export const logout = () => api.post('/auth/logout').then((r) => r.data);
export const updateProfile = (name) => api.patch('/auth/profile', { name }).then((r) => r.data.data);
export const changePassword = (payload) => api.patch('/auth/change-password', payload).then((r) => r.data.data);
