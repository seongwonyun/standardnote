// frontend/types/index.ts

export interface NoticeVersion {
  id: number;
  version: string;
  content: string;
  is_active: boolean;
  created_at: string;
}

export interface ContractType {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  standard?: string;
  comingSoon?: boolean;
  icon?: string;
}

export interface ChecklistItem {
  id: number;
  contract_type: string;
  category: string;
  item_key: string;
  item_title: string;
  description: string;
  standard_reference: string;
  is_required: boolean;
  display_order: number;
}

export interface AnalysisResult {
  summary: {
    totalItems: number;
    greenCount: number;
    orangeCount: number;
    whiteCount: number;
    requiredMissing: number;
  };
  items: AnalysisItem[];
  disclaimer: string;
}

export interface AnalysisItem {
  category: string;
  title: string;
  description: string;
  signal: "green" | "orange" | "white";
  message: string;
  standardReference: string;
  isRequired: boolean;
}

export interface AnalysisResponse {
  status: "PROCESSING" | "DONE" | "ERROR";
  progress?: number;
  message?: string;
  analysisId?: string;
  contractType?: string;
  fileName?: string;
  completedAt?: string;
  result?: AnalysisResult;
}

export interface UploadResponse {
  success: boolean;
  analysisId: string;
  message: string;
  error?: string;
}

export type Step =
  | "home"
  | "select"
  | "consent"
  | "upload"
  | "analyzing"
  | "result";
