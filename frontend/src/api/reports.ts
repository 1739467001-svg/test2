import api from './client';
import type { DashboardData } from '../types';

export const reportsApi = {
  getDashboard: (academicYear: string, semester: string): Promise<DashboardData> =>
    api.get('/reports/dashboard', { params: { academicYear, semester } }),

  getSupervisorStats: (params: {
    collegeId?: string;
    academicYear: string;
    semester: string;
  }): Promise<any[]> => api.get('/reports/supervisor-stats', { params }),

  getCollegeStats: (academicYear: string, semester: string): Promise<any[]> =>
    api.get('/reports/college-stats', { params: { academicYear, semester } }),

  getCommonProblemStats: (params: {
    collegeId?: string;
    academicYear: string;
    semester: string;
  }): Promise<any[]> => api.get('/reports/common-problem-stats', { params }),

  exportReport: (params: {
    collegeId?: string;
    academicYear: string;
    semester: string;
  }): Promise<Blob> =>
    api.get('/reports/export', {
      params,
      responseType: 'blob',
    }),
};
