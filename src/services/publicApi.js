import { api } from './api';

export const publicApi = {
  getSettings: () => api.get('/settings/public').then((r) => r.data.data),
  getMaster: (type) => api.get('/master', { params: type ? { type } : {} }).then((r) => r.data.data),
  getProviders: (params) => api.get('/providers', { params }).then((r) => r.data),
  getBlogs: (params) => api.get('/blogs', { params }).then((r) => r.data),
  getBlogBySlug: (slug) => api.get(`/blogs/${slug}`).then((r) => r.data.data),
  getCategories: () => api.get('/categories').then((r) => r.data.data),
  getLocationPages: (params) => api.get('/location-pages', { params }).then((r) => r.data),
  getLocationBySlug: (slug) => api.get(`/location-pages/${slug}`).then((r) => r.data.data),
  getFaqs: (params) => api.get('/faqs', { params }).then((r) => r.data.data),
  getPageNavItems: () => api.get('/page-content').then((r) => r.data.data),
  getPageContent: (slug) => api.get(`/page-content/${slug}`).then((r) => r.data.data),
  submitAppointment: (payload) => api.post('/appointments', payload).then((r) => r.data),
  submitDoctorInquiry: (payload) => api.post('/doctor-inquiries', payload).then((r) => r.data),
};
