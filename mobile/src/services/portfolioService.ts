import api from './api';
import { PaginationInfo, Portfolio, PortfolioAnalytics, PortfolioStats, ProjectItem } from '../types';

export interface CreatePortfolioPayload {
  title: string;
  category: string;
  selectedTemplate?: string;
  [key: string]: unknown;
}

export const portfolioService = {
  async list(params?: { page?: number; limit?: number; status?: string; search?: string; category?: string }): Promise<{
    portfolios: Portfolio[];
    stats: PortfolioStats;
    pagination: PaginationInfo;
  }> {
    const { data } = await api.get('/portfolios', { params });
    return { portfolios: data.portfolios || [], stats: data.stats, pagination: data.pagination };
  },

  async stats(): Promise<{ stats: PortfolioStats; recentlyEdited: Portfolio[] }> {
    const { data } = await api.get('/portfolios/stats');
    return { stats: data.stats, recentlyEdited: data.recentlyEdited || [] };
  },

  async getById(id: string): Promise<{ portfolio: Portfolio; analytics: PortfolioAnalytics }> {
    const { data } = await api.get(`/portfolios/${id}`);
    return { portfolio: data.portfolio, analytics: data.analytics };
  },

  async create(payload: CreatePortfolioPayload): Promise<{ portfolio: Portfolio; publicUrl: string }> {
    const { data } = await api.post('/portfolios', payload);
    return { portfolio: data.portfolio, publicUrl: data.publicUrl };
  },

  async update(id: string, payload: Record<string, unknown>): Promise<Portfolio> {
    const { data } = await api.put(`/portfolios/${id}`, payload);
    return data.portfolio;
  },

  async remove(id: string): Promise<string> {
    const { data } = await api.delete(`/portfolios/${id}`);
    return data.message;
  },

  async publish(id: string, latestPayload?: Record<string, unknown>): Promise<{ portfolio: Portfolio; publicUrl: string; slug: string }> {
    const { data } = await api.post(`/portfolios/${id}/publish`, latestPayload || {});
    return { portfolio: data.portfolio, publicUrl: data.publicUrl, slug: data.slug };
  },

  async unpublish(id: string): Promise<Portfolio> {
    const { data } = await api.post(`/portfolios/${id}/unpublish`);
    return data.portfolio;
  },

  async addProject(portfolioId: string, project: Partial<ProjectItem>): Promise<ProjectItem[]> {
    const { data } = await api.post(`/portfolios/${portfolioId}/projects`, project);
    return data.projects;
  },

  async updateProject(portfolioId: string, projectId: string, project: Partial<ProjectItem>): Promise<ProjectItem[]> {
    const { data } = await api.put(`/portfolios/${portfolioId}/projects/${projectId}`, project);
    return data.projects;
  },

  async deleteProject(portfolioId: string, projectId: string): Promise<ProjectItem[]> {
    const { data } = await api.delete(`/portfolios/${portfolioId}/projects/${projectId}`);
    return data.projects;
  },

  async analytics(id: string): Promise<PortfolioAnalytics> {
    const { data } = await api.get(`/portfolios/${id}/analytics`);
    return data.analytics;
  },
};
