import apiClient from './client';
import { Client, Tool } from '../types';

export const adminApi = {
  getClients: async (): Promise<{ clients: (Client & { users: { username: string }[]; tools: { id: string }[] })[] }> => {
    const res = await apiClient.get('/admin/clients');
    return res.data;
  },

  createClient: async (data: {
    clientName: string;
    responsibleUsername: string;
  }): Promise<{ client: Client; credentials: { username: string; password: string } }> => {
    const res = await apiClient.post('/admin/clients', data);
    return res.data;
  },

  finalizeClient: async (id: string): Promise<{ client: Client }> => {
    const res = await apiClient.put(`/admin/clients/${id}/finalize`);
    return res.data;
  },

  getClientTools: async (id: string): Promise<{ tools: Tool[] }> => {
    const res = await apiClient.get(`/admin/clients/${id}/tools`);
    return res.data;
  },
};
