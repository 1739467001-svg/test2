import api from './client';
import type { User, College, CommonProblem, SemesterTask, PaginatedResponse, Role } from '../types';

// 用户管理
export const usersApi = {
  getAll: (query: {
    page?: number;
    limit?: number;
    role?: Role;
    collegeId?: string;
    search?: string;
  } = {}): Promise<PaginatedResponse<User>> =>
    api.get('/admin/users', { params: query }),

  getById: (id: string): Promise<User> => api.get(`/admin/users/${id}`),

  create: (data: {
    name: string;
    email: string;
    password: string;
    role: Role;
    collegeId?: string;
  }): Promise<User> => api.post('/admin/users', data),

  update: (id: string, data: Partial<{
    name: string;
    email: string;
    password: string;
    role: Role;
    collegeId?: string;
  }>): Promise<User> => api.patch(`/admin/users/${id}`, data),

  delete: (id: string): Promise<void> => api.delete(`/admin/users/${id}`),

  resetPassword: (id: string, password: string): Promise<void> =>
    api.post(`/admin/users/${id}/reset-password`, { password }),
};

// 学院管理
export const collegesApi = {
  getAll: (): Promise<College[]> => api.get('/admin/colleges'),

  getById: (id: string): Promise<College> => api.get(`/admin/colleges/${id}`),

  create: (name: string): Promise<College> => api.post('/admin/colleges', { name }),

  update: (id: string, name: string): Promise<College> =>
    api.patch(`/admin/colleges/${id}`, { name }),

  delete: (id: string): Promise<void> => api.delete(`/admin/colleges/${id}`),
};

// 常见问题管理
export const commonProblemsApi = {
  getAll: (activeOnly = false): Promise<CommonProblem[]> =>
    api.get('/admin/common-problems', { params: { activeOnly } }),

  create: (data: { content: string; category: string; isActive?: boolean }): Promise<CommonProblem> =>
    api.post('/admin/common-problems', data),

  update: (id: string, data: Partial<{ content: string; category: string; isActive: boolean }>): Promise<CommonProblem> =>
    api.patch(`/admin/common-problems/${id}`, data),

  delete: (id: string): Promise<void> => api.delete(`/admin/common-problems/${id}`),
};

// 学期任务管理
export const semesterTasksApi = {
  getAll: (): Promise<SemesterTask[]> => api.get('/admin/semester-tasks'),

  get: (academicYear: string, semester: string): Promise<SemesterTask> =>
    api.get('/admin/semester-task', { params: { academicYear, semester } }),

  createOrUpdate: (data: { academicYear: string; semester: string; taskCount: number }): Promise<SemesterTask> =>
    api.post('/admin/semester-task', data),

  delete: (id: string): Promise<void> => api.delete(`/admin/semester-tasks/${id}`),
};
