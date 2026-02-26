import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, List, Tag, Typography, Space, Spin, Rate } from 'antd';
import { StarOutlined, FileTextOutlined } from '@ant-design/icons';
import { supervisionsApi, reportsApi } from '../../api';
import { useAuthStore } from '../../stores';
import { getCurrentSemester, getDayName } from '../../utils';
import { SupervisionStatus, type Supervision, type DashboardData } from '../../types';

const { Title, Text } = Typography;

const InstructorDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [recentEvaluations, setRecentEvaluations] = useState<Supervision[]>([]);

  const { academicYear, semester } = getCurrentSemester();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardData, evaluationsData] = await Promise.all([
          reportsApi.getDashboard(academicYear, semester),
          supervisionsApi.getAll({ limit: 10, status: SupervisionStatus.COMPLETED, academicYear, semester }),
        ]);
        setDashboard(dashboardData);
        setRecentEvaluations(evaluationsData.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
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
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="收到评价"
              value={dashboard?.taskProgress.completed || 0}
              suffix="次"
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="平均评分"
              value={dashboard?.averageScores.overall || '-'}
              suffix={dashboard?.averageScores.overall ? '/ 5.0' : ''}
              valueStyle={{ color: '#52c41a' }}
              prefix={<StarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">教师风范</Text>
                <Rate disabled value={dashboard?.averageScores.demeanor || 0} style={{ fontSize: 14 }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">学生状态</Text>
                <Rate disabled value={dashboard?.averageScores.student || 0} style={{ fontSize: 14 }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">课程内容</Text>
                <Rate disabled value={dashboard?.averageScores.content || 0} style={{ fontSize: 14 }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">教学过程</Text>
                <Rate disabled value={dashboard?.averageScores.process || 0} style={{ fontSize: 14 }} />
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card title="收到的评价" style={{ marginTop: 24 }}>
        <List
          dataSource={recentEvaluations}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={
                  <Space>
                    {item.course.name}
                    <Tag color="blue">{item.overallScore?.toFixed(1)} 分</Tag>
                  </Space>
                }
                description={
                  <Space direction="vertical" size={0}>
                    <Text type="secondary">
                      {getDayName(item.course.dayOfWeek)} 第{item.course.timeSlot}节 · {item.course.location}
                    </Text>
                    {item.highlights && (
                      <Text style={{ color: '#52c41a' }}>亮点：{item.highlights}</Text>
                    )}
                    {item.suggestions && (
                      <Text style={{ color: '#faad14' }}>建议：{item.suggestions}</Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
          locale={{ emptyText: '暂无评价记录' }}
        />
      </Card>
    </div>
  );
};

export default InstructorDashboard;
