import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores';
import { Role } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // 重定向到用户对应的首页
    const roleHomePaths: Record<Role, string> = {
      [Role.SUPERVISOR]: '/supervisor',
      [Role.INSTRUCTOR]: '/instructor',
      [Role.ACADEMIC_SECRETARY]: '/secretary',
      [Role.SUPER_ADMIN]: '/admin',
    };
    return <Navigate to={roleHomePaths[user.role]} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
