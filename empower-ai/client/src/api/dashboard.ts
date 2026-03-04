import apiClient from './client';
import { Client, Tool, AnalysisResult } from '../types';

export const dashboardApi = {
  getClient: async (): Promise<{ client: Client }> => {
    const res = await apiClient.get('/dashboard/client');
    return res.data;
  },

  getTools: async (): Promise<{ tools: Tool[] }> => {
    const res = await apiClient.get('/dashboard/tools');
    return res.data;
  },

  addTool: async (data: { productName: string; productUrl?: string; version?: string }): Promise<{ tool: Tool }> => {
    const res = await apiClient.post('/dashboard/tools', data);
    return res.data;
  },

  deleteTool: async (id: string): Promise<void> => {
    await apiClient.delete(`/dashboard/tools/${id}`);
  },

  saveTools: async (tools: Tool[]): Promise<void> => {
    await apiClient.post('/dashboard/tools/save', { tools });
  },

  updateResult: async (
    resultId: string,
    data: Partial<Pick<AnalysisResult, 'riskLevel' | 'status' | 'mitigation1' | 'mitigation2' | 'mitigation3' | 'mitigation4'>>
  ): Promise<{ result: AnalysisResult }> => {
    const res = await apiClient.put(`/dashboard/results/${resultId}`, data);
    return res.data;
  },
};
