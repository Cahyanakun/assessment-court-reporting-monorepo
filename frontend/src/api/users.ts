import api from './axios';

export interface UserDetail {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'reporter' | 'editor';
  location?: string | null;
  availability: boolean;
  rate: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReporterSuggestions {
  suggested: UserDetail[];
  others: UserDetail[];
}

export async function getReporters(): Promise<UserDetail[]> {
  const response = await api.get('/users/reporters');
  return response.data;
}

export async function getEditors(): Promise<UserDetail[]> {
  const response = await api.get('/users/editors');
  return response.data;
}

export async function suggestReporters(jobId: string): Promise<ReporterSuggestions> {
  const response = await api.get(`/users/reporters/suggest?job_id=${jobId}`);
  return response.data;
}
