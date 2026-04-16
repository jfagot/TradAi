import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export interface TranslationJob {
  jobId: string;
  status: 'awaiting_column_review' | 'processing' | 'awaiting_review' | 'completed' | 'error';
  columns: Array<{ name: string; sample: string; isLikelyTranslatable: boolean }>;
  progress: number;
  tokenUsage: number;
  error?: string;
  downloads: Record<string, string>;
}

export interface KbEntry {
  id: number;
  source: string;
  target: string;
  sourceLang: string;
  targetLang: string;
  importedFrom: string;
  createdAt: string;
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
  submitColumns: async (jobId: string, selectedColumns: string[]) => {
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
    const { data } = await api.get<KbEntry[]>('/kb/entries', { params });
    return data;
  },
  getCount: async () => {
    const { data } = await api.get<{ count: number }>('/kb/count');
    return data.count;
  },
  getLanguagePairs: async () => {
    const { data } = await api.get<Array<{ source: string; target: string }>>('/kb/language-pairs');
    return data;
  },
  deleteEntry: async (id: number) => {
    await api.delete(`/kb/entries/${id}`);
  },
  wipeKb: async () => {
    await api.delete('/kb/entries?confirm=true');
  }
};
