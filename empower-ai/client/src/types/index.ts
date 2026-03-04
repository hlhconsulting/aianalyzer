export type Role = 'ADMIN' | 'RESPONSIBLE';
export type ClientStatus = 'SETUP' | 'ANALYZING' | 'FINALIZED';
export type ToolStatus = 'OFFEN' | 'IN_BEARBEITUNG' | 'UMGESETZT';
export type RiskLevel = 'gering' | 'mittel' | 'hoch';

export interface User {
  id: string;
  username: string;
  role: Role;
  clientId?: string;
}

export interface AnalysisResult {
  id: string;
  toolId: string;
  analysisId: string;
  weightedAvg?: number;
  riskLevel?: RiskLevel;
  aiSummary?: string;
  productDescription?: string;
  mitigation1?: string;
  mitigation2?: string;
  mitigation3?: string;
  mitigation4?: string;
  mitigation1Status?: ToolStatus;
  mitigation2Status?: ToolStatus;
  mitigation3Status?: ToolStatus;
  mitigation4Status?: ToolStatus;
  euAiActClassification?: string;
  euAiActReasoning?: string;
  contactPerson?: string;
  status: ToolStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Tool {
  id: string;
  clientId: string;
  productName: string;
  productUrl: string;
  privacyUrl: string;
  version: string;
  scale1: number | null;
  scale2: number | null;
  scale3: number | null;
  scale4: number | null;
  scale5: number | null;
  sortOrder: number;
  createdAt: string;
  analysisResult?: AnalysisResult;
  uploadedFiles?: UploadedFile[];
}

export interface Client {
  id: string;
  name: string;
  status: ClientStatus;
  createdAt: string;
}

export interface UploadedFile {
  id: string;
  toolId: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface AnalysisProgress {
  status: 'idle' | 'running' | 'complete' | 'error';
  currentTool: number;
  totalTools: number;
  currentToolName?: string;
  error?: string;
}
