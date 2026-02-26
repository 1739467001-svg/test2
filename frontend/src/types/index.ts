// 用户角色
export const Role = {
  SUPERVISOR: 'SUPERVISOR',
  INSTRUCTOR: 'INSTRUCTOR',
  ACADEMIC_SECRETARY: 'ACADEMIC_SECRETARY',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;
export type Role = typeof Role[keyof typeof Role];

// 评价状态
export const SupervisionStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
} as const;
export type SupervisionStatus = typeof SupervisionStatus[keyof typeof SupervisionStatus];

// 用户
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  collegeId?: string;
  college?: College;
  createdAt: string;
  updatedAt: string;
}

// 学院
export interface College {
  id: string;
  name: string;
  _count?: {
    users: number;
    courses: number;
  };
}

// 课程
export interface Course {
  id: string;
  academicYear: string;
  semester: string;
  name: string;
  property: string;
  location: string;
  classNumber: string;
  instructorName: string;
  campus: string;
  dayOfWeek: number;
  weekType: string;
  weekPattern: string;
  timeSlot: string;
  studentMajor: string;
  studentCount: number;
  collegeId: string;
  college: College;
}

// 督导评价
export interface Supervision {
  id: string;
  supervisorId: string;
  supervisor: Pick<User, 'id' | 'name' | 'email'>;
  instructorId?: string;
  instructor?: Pick<User, 'id' | 'name' | 'email'>;
  courseId: string;
  course: Course;
  status: SupervisionStatus;
  submittedAt?: string;
  weekNumber?: number;
  demeanorScore?: number;
  studentScore?: number;
  contentScore?: number;
  processScore?: number;
  overallScore?: number;
  commonProblemIds: string[];
  highlights?: string;
  suggestions?: string;
  createdAt: string;
  updatedAt: string;
}

// 常见问题
export interface CommonProblem {
  id: string;
  content: string;
  category: string;
  isActive: boolean;
}

// 学期任务
export interface SemesterTask {
  id: string;
  academicYear: string;
  semester: string;
  taskCount: number;
}

// 分页响应
export interface PaginatedResponse<T> {
  data: T[];
  totalPages: number;
  currentPage: number;
  total: number;
}

// 登录响应
export interface LoginResponse {
  accessToken: string;
  user: User;
}

// 仪表盘数据
export interface DashboardData {
  taskProgress: {
    completed: number;
    total: number;
    percentage: number;
  };
  pending: number;
  averageScores: {
    demeanor: number | null;
    student: number | null;
    content: number | null;
    process: number | null;
    overall: number | null;
  };
}
