import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { MainLayout, ProtectedRoute } from './components';
import { Role } from './types';
import LoginPage from './pages/auth/LoginPage';
import SupervisorDashboard from './pages/supervisor/Dashboard';
import SupervisorCalendar from './pages/supervisor/Calendar';
import SupervisorEvaluations from './pages/supervisor/Evaluations';
import EvaluateForm from './pages/supervisor/EvaluateForm';
import InstructorDashboard from './pages/instructor/Dashboard';
import InstructorEvaluations from './pages/instructor/Evaluations';
import SecretaryDashboard from './pages/secretary/Dashboard';
import SecretaryImport from './pages/secretary/Import';
import SecretaryReports from './pages/secretary/Reports';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminCourses from './pages/admin/Courses';
import AdminSettings from './pages/admin/Settings';
import AdminReports from './pages/admin/Reports';

const theme = {
  token: {
    colorPrimary: '#1e3a5f',
    borderRadius: 6,
  },
};

function App() {
  return (
    <ConfigProvider locale={zhCN} theme={theme}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* 督导老师路由 */}
          <Route path="/supervisor" element={
            <ProtectedRoute allowedRoles={[Role.SUPERVISOR]}>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<SupervisorDashboard />} />
            <Route path="calendar" element={<SupervisorCalendar />} />
            <Route path="evaluations" element={<SupervisorEvaluations />} />
            <Route path="evaluate/:id" element={<EvaluateForm />} />
          </Route>

          {/* 授课教师路由 */}
          <Route path="/instructor" element={
            <ProtectedRoute allowedRoles={[Role.INSTRUCTOR]}>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<InstructorDashboard />} />
            <Route path="evaluations" element={<InstructorEvaluations />} />
          </Route>

          {/* 教学秘书路由 */}
          <Route path="/secretary" element={
            <ProtectedRoute allowedRoles={[Role.ACADEMIC_SECRETARY]}>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<SecretaryDashboard />} />
            <Route path="import" element={<SecretaryImport />} />
            <Route path="reports" element={<SecretaryReports />} />
          </Route>

          {/* 超级管理员路由 */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={[Role.SUPER_ADMIN]}>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="courses" element={<AdminCourses />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="reports" element={<AdminReports />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
