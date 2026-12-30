import api from './api';
import { User } from '../types';

interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
  message?: string;
}

export const authService = {
  async register(payload: { name: string; email: string; password: string; confirmPassword: string }): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    return data;
  },

  async me(): Promise<User> {
    const { data } = await api.get<{ success: boolean; user: User }>('/auth/me');
    return data.user;
  },

  async forgotPassword(email: string): Promise<{ message: string; resetToken?: string; note?: string }> {
    const { data } = await api.post<{ message: string; resetToken?: string; note?: string }>('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword(payload: { token: string; password: string; confirmPassword: string }): Promise<{ message: string; token?: string; user?: User }> {
    const { data } = await api.post<{ message: string; token?: string; user?: User }>('/auth/reset-password', payload);
    return data;
  },
};
