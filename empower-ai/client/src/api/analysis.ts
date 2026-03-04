import apiClient from './client';
import { AnalysisProgress } from '../types';

export const analysisApi = {
  start: async (): Promise<{ message: string }> => {
    const res = await apiClient.post('/analysis/start');
    return res.data;
  },

  getStatus: async (): Promise<{ progress: AnalysisProgress }> => {
    const res = await apiClient.get('/analysis/status');
    return res.data;
  },

  getExportUrl: (format: 'xlsx' | 'csv'): string => {
    return `/api/export?format=${format}`;
  },
};
