import { Role } from '../types';

export const getRoleName = (role: Role): string => {
  const roleNames: Record<Role, string> = {
    [Role.SUPERVISOR]: '督导老师',
    [Role.INSTRUCTOR]: '授课教师',
    [Role.ACADEMIC_SECRETARY]: '教学秘书',
    [Role.SUPER_ADMIN]: '超级管理员',
  };
  return roleNames[role] || role;
};

export const getRoleColor = (role: Role): string => {
  const roleColors: Record<Role, string> = {
    [Role.SUPERVISOR]: 'blue',
    [Role.INSTRUCTOR]: 'green',
    [Role.ACADEMIC_SECRETARY]: 'orange',
    [Role.SUPER_ADMIN]: 'red',
  };
  return roleColors[role] || 'default';
};

export const getDayName = (day: number): string => {
  const days = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  return days[day] || '';
};

export const getWeekTypeName = (type: string): string => {
  const types: Record<string, string> = {
    ALL: '全部',
    ODD: '单周',
    EVEN: '双周',
  };
  return types[type] || type;
};

export const getCurrentSemester = (): { academicYear: string; semester: string } => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  if (month >= 9) {
    return { academicYear: `${year}-${year + 1}`, semester: '第一学期' };
  } else if (month >= 2) {
    return { academicYear: `${year - 1}-${year}`, semester: '第二学期' };
  } else {
    return { academicYear: `${year - 1}-${year}`, semester: '第一学期' };
  }
};

export const getCurrentWeek = (semesterStart: Date = new Date('2025-02-24')): number => {
  const now = new Date();
  const diff = now.getTime() - semesterStart.getTime();
  const weeks = Math.ceil(diff / (7 * 24 * 60 * 60 * 1000));
  return Math.max(1, Math.min(weeks, 20));
};
