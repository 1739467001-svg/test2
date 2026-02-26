import api from './client';
import type { Course, PaginatedResponse } from '../types';

export interface CourseQuery {
  page?: number;
  limit?: number;
  collegeId?: string;
  campus?: string;
  property?: string;
  academicYear?: string;
  semester?: string;
  dayOfWeek?: number;
  search?: string;
}

export const coursesApi = {
  getAll: (query: CourseQuery = {}): Promise<PaginatedResponse<Course>> =>
    api.get('/courses', { params: query }),

  getById: (id: string): Promise<Course> => api.get(`/courses/${id}`),

  getCalendar: (params: {
    academicYear: string;
    semester: string;
    weekNumber: number;
    collegeId?: string;
    campus?: string;
  }): Promise<Course[]> => api.get('/courses/calendar', { params }),

  import: (file: File): Promise<{ successCount: number; failureCount: number; errors: any[] }> => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/courses/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getImportHistory: (query: { page?: number; limit?: number }) =>
    api.get('/courses/import/history', { params: query }),
};
