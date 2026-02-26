import api from './client';
import type { Supervision, PaginatedResponse, SupervisionStatus } from '../types';

export interface SupervisionQuery {
  page?: number;
  limit?: number;
  status?: SupervisionStatus;
  supervisorId?: string;
  instructorId?: string;
  courseId?: string;
  collegeId?: string;
  academicYear?: string;
  semester?: string;
}

export interface CreateSupervisionDto {
  courseId: string;
  weekNumber?: number;
}

export interface SubmitSupervisionDto {
  demeanorScore: number;
  studentScore: number;
  contentScore: number;
  processScore: number;
  commonProblemIds?: string[];
  highlights: string;
  suggestions: string;
}

export const supervisionsApi = {
  getAll: (query: SupervisionQuery = {}): Promise<PaginatedResponse<Supervision>> =>
    api.get('/supervisions', { params: query }),

  getById: (id: string): Promise<Supervision> => api.get(`/supervisions/${id}`),

  create: (data: CreateSupervisionDto): Promise<Supervision> =>
    api.post('/supervisions', data),

  update: (id: string, data: Partial<SubmitSupervisionDto>): Promise<Supervision> =>
    api.patch(`/supervisions/${id}`, data),

  submit: (id: string, data: SubmitSupervisionDto): Promise<Supervision> =>
    api.post(`/supervisions/${id}/submit`, data),

  delete: (id: string): Promise<void> => api.delete(`/supervisions/${id}`),

  getTaskProgress: (academicYear: string, semester: string): Promise<{
    completed: number;
    total: number;
    percentage: number;
  }> => api.get('/supervisions/task-progress', { params: { academicYear, semester } }),
};
