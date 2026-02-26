import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card, Statistic, List, Tag, Button, Progress, Typography, Space, Spin } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  FileTextOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { supervisionsApi, reportsApi } from '../../api';
import { useAuthStore } from '../../stores';
import { getCurrentSemester, getDayName } from '../../utils';
import type { Supervision, DashboardData } from '../../types';

const { Title, Text } = Typography;

const SupervisorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [recentSupervisions, setRecentSupervisions] = useState<Supervision[]>([]);

  const { academicYear, semester } = getCurrentSemester();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardData, supervisionsData] = await Promise.all([
          reportsApi.getDashboard(academicYear, semester),
          supervisionsApi.getAll({ limit: 5, academicYear, semester }),
        ]);
        setDashboard(dashboardData);
        setRecentSupervisions(supervisionsData.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [academicYear, semester]);

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 4 }}>欢迎回来，{user?.name}</Title>
        <Text type="secondary">{academicYear} {semester}</Text>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="本学期任务"
              value={`${dashboard?.taskProgress.completed || 0} / ${dashboard?.taskProgress.total || 9}`}
              suffix="次"
              valueStyle={{ color: '#1890ff' }}
            />
            <Progress
              percent={dashboard?.taskProgress.percentage || 0}
              size="small"
              style={{ marginTop: 8 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="待评价课程"
              value={dashboard?.pending || 0}
              valueStyle={{ color: dashboard?.pending ? '#faad14' : '#52c41a' }}
              prefix={dashboard?.pending ? <ClockCircleOutlined /> : <CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="平均评分"
              value={dashboard?.averageScores.overall || '-'}
              suffix={dashboard?.averageScores.overall ? '/ 5.0' : ''}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                type="primary"
                icon={<CalendarOutlined />}
                block
                onClick={() => navigate('/supervisor/calendar')}
              >
                选择听课
              </Button>
              <Button
                icon={<FileTextOutlined />}
                block
                onClick={() => navigate('/supervisor/evaluations')}
              >
                我的评价
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card
        title="近期听课记录"
        style={{ marginTop: 24 }}
        extra={
          <Button type="link" onClick={() => navigate('/supervisor/evaluations')}>
            查看全部 <RightOutlined />
          </Button>
        }
      >
        <List
          dataSource={recentSupervisions}
          renderItem={(item) => (
            <List.Item
              actions={[
                item.status === 'PENDING' ? (
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => navigate(`/supervisor/evaluate/${item.id}`)}
                  >
                    去评价
                  </Button>
                ) : (
                  <Button
                    size="small"
                    onClick={() => navigate(`/supervisor/evaluate/${item.id}`)}
                  >
                    查看
                  </Button>
                ),
              ]}
            >
              <List.Item.Meta
                title={
                  <Space>
                    {item.course.name}
                    <Tag color={item.status === 'COMPLETED' ? 'success' : 'warning'}>
                      {item.status === 'COMPLETED' ? '已完成' : '待评价'}
                    </Tag>
                  </Space>
                }
                description={
                  <Space split="·">
                    <span>{item.course.instructorName}</span>
                    <span>{getDayName(item.course.dayOfWeek)} 第{item.course.timeSlot}节</span>
                    <span>{item.course.location}</span>
                  </Space>
                }
              />
              {item.status === 'COMPLETED' && item.overallScore && (
                <Text strong style={{ color: '#52c41a' }}>
                  {item.overallScore.toFixed(1)} 分
                </Text>
              )}
            </List.Item>
          )}
          locale={{ emptyText: '暂无听课记录' }}
        />
      </Card>
    </div>
  );
};

export default SupervisorDashboard;
