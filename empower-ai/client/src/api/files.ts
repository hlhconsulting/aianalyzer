import apiClient from './client';
import { UploadedFile } from '../types';

export const filesApi = {
  uploadFiles: async (toolId: string, files: FileList | File[]): Promise<{ files: UploadedFile[] }> => {
    const formData = new FormData();
    for (const file of Array.from(files)) {
      formData.append('files', file);
    }
    const res = await apiClient.post(`/files/upload/${toolId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  getFiles: async (toolId: string): Promise<{ files: UploadedFile[] }> => {
    const res = await apiClient.get(`/files/tool/${toolId}`);
    return res.data;
  },

  deleteFile: async (fileId: string): Promise<void> => {
    await apiClient.delete(`/files/${fileId}`);
  },

  getFileUrl: (fileId: string): string => {
    return `${apiClient.defaults.baseURL}/files/${fileId}`;
  },
};
