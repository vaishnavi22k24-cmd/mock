import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

export const fetchPublicPortfolio = (slug) => api.get(`/public/portfolios/${encodeURIComponent(slug)}`);
export const fetchPortfolioById = (id, token) =>
  api.get(`/portfolios/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
export const fetchTemplate = (key) => api.get(`/templates/${encodeURIComponent(key)}`);
export const fetchTemplates = () => api.get('/templates');

export default api;
