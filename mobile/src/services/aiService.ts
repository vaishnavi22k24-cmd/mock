import api from './api';
import { AIResult } from '../types';

export const aiService = {
  async generateSummary(payload: { text?: string; category?: string; role?: string; skills?: string[]; experience?: string; name?: string }): Promise<AIResult> {
    const { data } = await api.post<AIResult>('/ai/generate-summary', payload);
    return data;
  },

  async generateDescription(payload: { text?: string; projectName?: string; technologies?: string }): Promise<AIResult> {
    const { data } = await api.post<AIResult>('/ai/generate-description', payload);
    return data;
  },

  async improveContent(payload: { text: string }): Promise<AIResult> {
    const { data } = await api.post<AIResult>('/ai/improve-content', payload);
    return data;
  },

  async generateHeadline(payload: { category?: string; role?: string; skills?: string[] }): Promise<AIResult> {
    const { data } = await api.post<AIResult>('/ai/generate-headline', payload);
    return data;
  },

  async suggestSkills(payload: { category?: string }): Promise<{ skills: { name: string; proficiency?: string; category?: string }[]; fallback?: boolean; source?: string }> {
    const { data } = await api.post<{
      skills: (string | { name: string; proficiency?: string; category?: string })[];
      fallback?: boolean;
      source?: string;
    }>('/ai/suggest-skills', payload);
    const raw = Array.isArray(data.skills) ? data.skills : [];
    const skills = raw
      .map((item) =>
        typeof item === 'string'
          ? { name: item, proficiency: 'Intermediate', category: payload.category || 'General' }
          : { name: String(item?.name || ''), proficiency: item?.proficiency || 'Intermediate', category: item?.category || payload.category || 'General' }
      )
      .filter((s) => Boolean(s.name.trim()));
    return { skills, fallback: data.fallback, source: data.source };
  },
};
