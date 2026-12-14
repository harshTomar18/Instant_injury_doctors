import axios from 'axios';
import { toast } from 'react-toastify';

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : '';
}

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getCookie('iid_csrf');
    if (csrf) config.headers['X-CSRF-Token'] = csrf;
  }
  return config;
});

api.interceptors.response.use(
  (res) => {
    const method = (res.config?.method || 'get').toUpperCase();
    const url = res.config?.url || '';
    if (
      !['GET', 'HEAD', 'OPTIONS'].includes(method) &&
      !url.includes('/admin/auth/refresh') &&
      !res.config?.skipToast &&
      res.data?.message
    ) {
      toast.success(res.data.message);
    }
    return res;
  },
  async (err) => {
    const original = err.config;
    if (
      err.response?.status === 401 &&
      !original?._retry &&
      !original?.url?.includes('/admin/auth/login') &&
      !original?.url?.includes('/admin/auth/refresh')
    ) {
      original._retry = true;
      try {
        await api.post('/admin/auth/refresh');
        return api(original);
      } catch {
        // Refresh failed
      }
    }

    const method = (original?.method || 'get').toUpperCase();
    const url = original?.url || '';
    const isSilentAuthCheck = url.includes('/admin/auth/refresh') || url.includes('/admin/profile');
    if (
      !isSilentAuthCheck &&
      !original?.skipToast &&
      (!['GET', 'HEAD', 'OPTIONS'].includes(method) || (err.response?.status && err.response.status >= 500))
    ) {
      const msg = err.response?.data?.message || err.message || 'Something went wrong';
      toast.error(msg);
    }

    return Promise.reject(err);
  }
);
