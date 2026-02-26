import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Typography, Spin, Progress } from 'antd';
import { TeamOutlined, BookOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { reportsApi } from '../../api';
import { useAuthStore } from '../../stores';
import { getCurrentSemester } from '../../utils';

const { Title, Text } = Typography;

const SecretaryDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [supervisorStats, setSupervisorStats] = useState<any[]>([]);

  const { academicYear, semester } = getCurrentSemester();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const stats = await reportsApi.getSupervisorStats({
          academicYear,
          semester,
        });
        setSupervisorStats(stats);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [academicYear, semester]);

  const completedCount = supervisorStats.filter((s) => s.percentage >= 100).length;
  const totalCompleted = supervisorStats.reduce((sum, s) => sum + s.completed, 0);

  const columns = [
    { title: '督导老师', dataIndex: 'name', key: 'name' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    {
      title: '完成进度',
      key: 'progress',
      render: (_: any, record: any) => (
        <span>{record.completed} / {record.total}</span>
      ),
    },
    {
      title: '完成率',
      key: 'percentage',
      render: (_: any, record: any) => (
        <Progress
          percent={record.percentage}
          size="small"
          status={record.percentage >= 100 ? 'success' : 'active'}
          style={{ width: 100 }}
        />
      ),
    },
  ];

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 4 }}>教学秘书工作台</Title>
        <Text type="secondary">{user?.college?.name} · {academicYear} {semester}</Text>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="督导老师"
              value={supervisorStats.length}
              suffix="人"
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="已完成任务"
              value={completedCount}
              suffix={`/ ${supervisorStats.length} 人`}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="总听课次数"
              value={totalCompleted}
              suffix="次"
              prefix={<BookOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card title="督导任务完成情况" style={{ marginTop: 24 }}>
        <Table
          columns={columns}
          dataSource={supervisorStats}
          rowKey="id"
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default SecretaryDashboard;
