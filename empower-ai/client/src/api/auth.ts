import apiClient from './client';
import { User } from '../types';

export const authApi = {
  login: async (username: string, password: string): Promise<{ user: User }> => {
    const res = await apiClient.post('/auth/login', { username, password });
    return res.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  me: async (): Promise<{ user: User }> => {
    const res = await apiClient.get('/auth/me');
    return res.data;
  },
};
