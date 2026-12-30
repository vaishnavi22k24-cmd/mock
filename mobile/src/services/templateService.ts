import api from './api';
import { TemplateItem } from '../types';

export const templateService = {
  async list(category?: string): Promise<TemplateItem[]> {
    const { data } = await api.get<{ templates: TemplateItem[] }>('/templates', {
      params: category && category !== 'All' ? { category } : undefined,
    });
    return data.templates || [];
  },

  async getByKey(key: string): Promise<TemplateItem> {
    const { data } = await api.get<{ template: TemplateItem }>(`/templates/${encodeURIComponent(key)}`);
    return data.template;
  },
};
