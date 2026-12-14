import api from './api';

// Public
export const createEnquiry = (payload) => api.post('/enquiries', payload).then((r) => r.data);

// Admin
const clean = (params = {}) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));
export const listEnquiries = (params) => api.get('/enquiries', { params: clean(params) }).then((r) => r.data.data);
export const getEnquiry = (id) => api.get(`/enquiries/${id}`).then((r) => r.data.data.enquiry);
export const updateEnquiry = (id, patch) => api.patch(`/enquiries/${id}`, patch).then((r) => r.data.data.enquiry);
export const deleteEnquiry = (id) => api.delete(`/enquiries/${id}`).then((r) => r.data);
export const exportEnquiries = (params) =>
  api.get('/enquiries/export', { params: clean(params), responseType: 'blob' }).then((r) => r.data);
