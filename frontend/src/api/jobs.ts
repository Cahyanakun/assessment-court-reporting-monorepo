import api from './axios';

export interface Job {
  id: string;
  case_name: string;
  duration: number;
  location_type: 'physical' | 'remote';
  location?: string | null;
  status: 'NEW' | 'ASSIGNED' | 'TRANSCRIBED' | 'REVIEWED' | 'COMPLETED';
  reporter?: {
    id: string;
    name: string;
    email: string;
    location?: string | null;
    rate: number;
  } | null;
  editor?: {
    id: string;
    name: string;
    email: string;
    location?: string | null;
    rate: number;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export async function getJobs(): Promise<Job[]> {
  const response = await api.get('/jobs');
  return response.data;
}

export async function getJobById(id: string): Promise<Job> {
  const response = await api.get(`/jobs/${id}`);
  return response.data;
}

export async function createJob(data: {
  case_name: string;
  duration: number;
  location_type: 'physical' | 'remote';
  location?: string | null;
}): Promise<Job> {
  const response = await api.post('/jobs', data);
  return response.data;
}

export async function assignReporter(jobId: string, reporterId: string): Promise<Job> {
  const response = await api.patch(`/jobs/${jobId}/assign-reporter`, { reporterId });
  return response.data;
}

export async function assignEditor(jobId: string, editorId: string): Promise<Job> {
  const response = await api.patch(`/jobs/${jobId}/assign-editor`, { editorId });
  return response.data;
}

export async function updateStatus(jobId: string, status: string): Promise<Job> {
  const response = await api.patch(`/jobs/${jobId}/status`, { status });
  return response.data;
}
