import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// --- TRANSLATION TYPES ---
export type JobStatus = 
  | 'awaiting_column_review' 
  | 'translating' 
  | 'pending_review' 
  | 'finalizing' 
  | 'completed' 
  | 'failed';

export interface ColumnItem {
  index: number;
  header: string;
  translatable: boolean;
}

export interface ProgressInfo {
  total: number;
  kb: number;
  llm: number;
  message: string;
}

export interface TokenUsage {
  promptTokens: number | null;
  completionTokens: number | null;
}

export interface TranslationJob {
  jobId: string;
  status: JobStatus;
  columns: ColumnItem[];
  progress: ProgressInfo;
  tokenUsage: TokenUsage;
  error?: string;
  downloads: {
    review?: string;
    translated?: string;
  };
  createdAt: string;
  kbFileFilter?: string;
}

// --- KB TYPES ---
export interface KbEntry {
  id: number;
  sourceText: string;
  targetText: string;
  sourceLang: string;
  targetLang: string;
  importedFrom: string;
  createdAt: string;
}

export interface KbResponse {
  total: number;
  entries: KbEntry[];
}

export const translationApi = {
  createJob: async (formData: FormData) => {
    const { data } = await api.post<TranslationJob>('/translate/jobs', formData);
    return data;
  },
  getJob: async (jobId: string) => {
    const { data } = await api.get<TranslationJob>(`/translate/jobs/${jobId}`);
    return data;
  },
  submitColumns: async (jobId: string, selectedColumns: number[]) => {
    const { data } = await api.post(`/translate/jobs/${jobId}/columns`, { selectedColumns });
    return data;
  },
  acceptReview: async (jobId: string, upsertToKb: boolean) => {
    const { data } = await api.post(`/translate/jobs/${jobId}/accept-review`, { upsertToKb });
    return data;
  },
};

export const kbApi = {
  getEntries: async (params?: any) => {
    const { data } = await api.get<KbResponse>('/kb/entries', { params });
    return data;
  },
  getCount: async () => {
    const { data } = await api.get<{ count: number }>('/kb/count');
    return data.count;
  },
  getLanguagePairs: async () => {
    const { data } = await api.get<Array<{ sourceLang: string; targetLang: string }>>('/kb/language-pairs');
    return data;
  },
  deleteEntry: async (id: number) => {
    await api.delete(`/kb/entries/${id}`);
  },
  wipeKb: async () => {
    await api.delete('/kb/entries?confirm=true');
  },
  updateEntry: async (id: number, sourceText: string, targetText: string) => {
    await api.put(`/kb/entries/${id}`, { sourceText, targetText });
  }
};
