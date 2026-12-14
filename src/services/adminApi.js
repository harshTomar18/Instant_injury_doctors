import { api } from './api';

export const adminApi = {
  login: (payload) => api.post('/admin/auth/login', payload).then((r) => r.data.data),
  logout: () => api.post('/admin/auth/logout').then((r) => r.data),
  getProfile: () => api.get('/admin/profile').then((r) => r.data.data),
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data.data),

  // Providers
  listProviders: (params) => api.get('/admin/providers', { params }).then((r) => r.data),
  createProvider: (data) => api.post('/admin/providers', data).then((r) => r.data.data),
  updateProvider: (id, data) => api.patch(`/admin/providers/${id}`, data).then((r) => r.data.data),
  toggleProvider: (id, field) => api.patch(`/admin/providers/${id}/toggle/${field}`).then((r) => r.data.data),
  deleteProvider: (id) => api.delete(`/admin/providers/${id}`).then((r) => r.data),
  importProvidersCsv: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/admin/providers/import', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data);
  },

  // Appointments
  listAppointments: (params) => api.get('/admin/appointments', { params }).then((r) => r.data),
  updateAppointment: (id, data) => api.patch(`/admin/appointments/${id}`, data).then((r) => r.data.data),

  // Doctor Inquiries
  listInquiries: (params) => api.get('/admin/doctor-inquiries', { params }).then((r) => r.data),
  updateInquiry: (id, data) => api.patch(`/admin/doctor-inquiries/${id}`, data).then((r) => r.data.data),
  deleteInquiry: (id) => api.delete(`/admin/doctor-inquiries/${id}`).then((r) => r.data),

  // Blogs & Categories
  listBlogs: (params) => api.get('/admin/blogs', { params }).then((r) => r.data.data),
  createBlog: (data) => api.post('/admin/blogs', data).then((r) => r.data.data),
  updateBlog: (id, data) => api.patch(`/admin/blogs/${id}`, data).then((r) => r.data.data),
  deleteBlog: (id) => api.delete(`/admin/blogs/${id}`).then((r) => r.data),

  listCategories: () => api.get('/admin/categories').then((r) => r.data.data),
  createCategory: (data) => api.post('/admin/categories', data).then((r) => r.data.data),
  updateCategory: (id, data) => api.patch(`/admin/categories/${id}`, data).then((r) => r.data.data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`).then((r) => r.data),

  // Locations
  listLocations: (params) => api.get('/admin/location-pages', { params }).then((r) => r.data),
  createLocation: (data) => api.post('/admin/location-pages', data).then((r) => r.data.data),
  updateLocation: (id, data) => api.patch(`/admin/location-pages/${id}`, data).then((r) => r.data.data),
  deleteLocation: (id) => api.delete(`/admin/location-pages/${id}`).then((r) => r.data),

  // FAQs
  listFaqs: (params) => api.get('/admin/faqs', { params }).then((r) => r.data.data),
  createFaq: (data) => api.post('/admin/faqs', data).then((r) => r.data.data),
  updateFaq: (id, data) => api.patch(`/admin/faqs/${id}`, data).then((r) => r.data.data),
  deleteFaq: (id) => api.delete(`/admin/faqs/${id}`).then((r) => r.data),

  // Master Data
  listMaster: (params) => api.get('/admin/master', { params }).then((r) => r.data.data),
  createMaster: (data) => api.post('/admin/master', data).then((r) => r.data.data),
  updateMaster: (id, data) => api.patch(`/admin/master/${id}`, data).then((r) => r.data.data),
  deleteMaster: (id) => api.delete(`/admin/master/${id}`).then((r) => r.data),

  // Page Content
  listPageContents: () => api.get('/admin/page-content').then((r) => r.data.data),
  savePageContent: (slug, data) => api.put(`/admin/page-content/${slug}`, data).then((r) => r.data.data),
  deletePageContent: (slug) => api.delete(`/admin/page-content/${slug}`).then((r) => r.data),

  // SEO: Sitemap, Dynamic Generator & Redirects
  generateSeo: (payload) => api.post('/admin/seo/generate', payload).then((r) => r.data.data),
  syncAllSeo: () => api.post('/admin/seo/sync-all').then((r) => r.data.data),
  getSitemapInfo: () => api.get('/admin/sitemap').then((r) => r.data.data),
  listRedirects: () => api.get('/admin/redirects').then((r) => r.data.data),
  createRedirect: (data) => api.post('/admin/redirects', data).then((r) => r.data.data),
  updateRedirect: (id, data) => api.patch(`/admin/redirects/${id}`, data).then((r) => r.data.data),
  deleteRedirect: (id) => api.delete(`/admin/redirects/${id}`).then((r) => r.data),

  // Media
  listMedia: () => api.get('/admin/media').then((r) => r.data.data),
  uploadMedia: (file, alt = '') => {
    const fd = new FormData();
    fd.append('file', file);
    if (alt) fd.append('alt', alt);
    return api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data);
  },
  deleteMedia: (id) => api.delete(`/admin/media/${id}`).then((r) => r.data),

  // Settings
  getSettings: () => api.get('/admin/settings').then((r) => r.data.data),
  updateSettings: (data) => api.put('/admin/settings', data).then((r) => r.data.data),
};
