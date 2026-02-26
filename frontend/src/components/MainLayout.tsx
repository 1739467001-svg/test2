import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Typography, Space, theme } from 'antd';
import {
  DashboardOutlined,
  CalendarOutlined,
  FileTextOutlined,
  BarChartOutlined,
  UserOutlined,
  BookOutlined,
  SettingOutlined,
  LogoutOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../stores';
import { Role } from '../types';
import { getRoleName } from '../utils';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { token: themeToken } = theme.useToken();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getMenuItems = () => {
    const baseItems = [];

    if (user?.role === Role.SUPERVISOR) {
      baseItems.push(
        { key: '/supervisor', icon: <DashboardOutlined />, label: '工作台' },
        { key: '/supervisor/calendar', icon: <CalendarOutlined />, label: '课程日历' },
        { key: '/supervisor/evaluations', icon: <FileTextOutlined />, label: '我的评价' },
      );
    }

    if (user?.role === Role.INSTRUCTOR) {
      baseItems.push(
        { key: '/instructor', icon: <DashboardOutlined />, label: '工作台' },
        { key: '/instructor/evaluations', icon: <FileTextOutlined />, label: '收到的评价' },
      );
    }

    if (user?.role === Role.ACADEMIC_SECRETARY) {
      baseItems.push(
        { key: '/secretary', icon: <DashboardOutlined />, label: '工作台' },
        { key: '/secretary/import', icon: <UploadOutlined />, label: '课表导入' },
        { key: '/secretary/reports', icon: <BarChartOutlined />, label: '数据报表' },
      );
    }

    if (user?.role === Role.SUPER_ADMIN) {
      baseItems.push(
        { key: '/admin', icon: <DashboardOutlined />, label: '管理中心' },
        { key: '/admin/users', icon: <UserOutlined />, label: '用户管理' },
        { key: '/admin/courses', icon: <BookOutlined />, label: '课程管理' },
        { key: '/admin/reports', icon: <BarChartOutlined />, label: '全校报表' },
        { key: '/admin/settings', icon: <SettingOutlined />, label: '系统设置' },
      );
    }

    return baseItems;
  };

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        style={{ background: themeToken.colorBgContainer }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: `1px solid ${themeToken.colorBorderSecondary}`,
        }}>
          <Text strong style={{ fontSize: collapsed ? 14 : 16, color: themeToken.colorPrimary }}>
            {collapsed ? '督导' : '教学督导系统'}
          </Text>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={getMenuItems()}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header style={{
          background: themeToken.colorBgContainer,
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          borderBottom: `1px solid ${themeToken.colorBorderSecondary}`,
        }}>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar style={{ backgroundColor: themeToken.colorPrimary }}>
                {user?.name?.charAt(0)}
              </Avatar>
              <div style={{ lineHeight: 1.2 }}>
                <Text strong>{user?.name}</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {user?.role && getRoleName(user.role)}
                </Text>
              </div>
            </Space>
          </Dropdown>
        </Header>
        <Content style={{
          margin: 24,
          padding: 24,
          background: themeToken.colorBgContainer,
          borderRadius: themeToken.borderRadiusLG,
          minHeight: 280,
        }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
