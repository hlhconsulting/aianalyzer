import apiClient from './client';

export interface CategorySummary {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface Mitigation {
  id: string;
  title: string;
  description: string;
  effort: 'gering' | 'mittel' | 'hoch';
}

export interface DicoRisk {
  id: string;
  title: string;
  description: string;
  regulations: string[];
  mitigations: Mitigation[];
}

export interface DicoCategory extends CategorySummary {
  risks: DicoRisk[];
}

export interface AiResearchResult {
  summary: string;
  sources: string[];
  disclaimer: string;
}

export const complianceApi = {
  getCategories: async (): Promise<{ categories: CategorySummary[] }> => {
    const res = await apiClient.get('/compliance/categories');
    return res.data;
  },

  getCategory: async (id: string): Promise<{ category: DicoCategory }> => {
    const res = await apiClient.get(`/compliance/categories/${id}`);
    return res.data;
  },

  getRisk: async (categoryId: string, riskId: string): Promise<{ risk: DicoRisk }> => {
    const res = await apiClient.get(`/compliance/categories/${categoryId}/risks/${riskId}`);
    return res.data;
  },

  runResearch: async (topic: string, context: string): Promise<{ result: AiResearchResult }> => {
    const res = await apiClient.post('/compliance/research', { topic, context });
    return res.data;
  },
};
