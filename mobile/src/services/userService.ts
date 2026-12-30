import api from './api';
import { PortfolioStats, ProfileCompletion, User } from '../types';
import { uploadService } from './uploadService';

interface ProfileResponse {
  success: boolean;
  user: User;
  stats: { totalPortfolios: number; publishedPortfolios: number; draftPortfolios: number; totalViews: number };
  profileCompletion: ProfileCompletion;
}

export const userService = {
  async getProfile(): Promise<{ user: User; stats: PortfolioStats; profileCompletion: ProfileCompletion }> {
    const { data } = await api.get<ProfileResponse>('/users/profile');
    return {
      user: data.user,
      stats: {
        total: data.stats.totalPortfolios,
        published: data.stats.publishedPortfolios,
        drafts: data.stats.draftPortfolios,
        views: data.stats.totalViews,
      },
      profileCompletion: data.profileCompletion,
    };
  },

  async updateProfile(payload: { name?: string; email?: string; bio?: string; profileImage?: string }): Promise<User> {
    const { data } = await api.put<{ success: boolean; user: User; message: string }>('/users/profile', payload);
    return data.user;
  },

  async changePassword(payload: { currentPassword: string; newPassword: string; confirmPassword: string }): Promise<string> {
    const { data } = await api.put<{ success: boolean; message: string }>('/users/change-password', payload);
    return data.message;
  },

  async deleteAccount(payload: { password: string; confirmText: string }): Promise<string> {
    const { data } = await api.delete<{ success: boolean; message: string }>('/users/account', { data: payload });
    return data.message;
  },

  async uploadAvatar(asset: { uri: string; type?: string | null; fileName?: string | null }, onProgress?: (percent: number) => void): Promise<string> {
    return uploadService.uploadImage(asset, 'profile', onProgress);
  },
};
