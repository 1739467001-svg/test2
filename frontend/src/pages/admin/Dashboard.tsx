import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Typography, Spin } from 'antd';
import { BookOutlined, FileTextOutlined, BankOutlined } from '@ant-design/icons';
import { reportsApi, collegesApi } from '../../api';
import { getCurrentSemester } from '../../utils';

const { Title, Text } = Typography;

const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [collegeStats, setCollegeStats] = useState<any[]>([]);
  const [colleges, setColleges] = useState<any[]>([]);

  const { academicYear, semester } = getCurrentSemester();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [stats, collegeList] = await Promise.all([
          reportsApi.getCollegeStats(academicYear, semester),
          collegesApi.getAll(),
        ]);
        setCollegeStats(stats);
        setColleges(collegeList);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [academicYear, semester]);

  const totalCourses = collegeStats.reduce((sum, c) => sum + c.courseCount, 0);
  const totalSupervisions = collegeStats.reduce((sum, c) => sum + c.supervisionCount, 0);
  const avgScore = collegeStats.filter(c => c.averageScore).reduce((sum, c, _, arr) => sum + c.averageScore / arr.length, 0);

  const columns = [
    { title: '学院', dataIndex: 'name', key: 'name' },
    { title: '课程数', dataIndex: 'courseCount', key: 'courseCount' },
    { title: '听课次数', dataIndex: 'supervisionCount', key: 'supervisionCount' },
    {
      title: '平均评分',
      dataIndex: 'averageScore',
      key: 'averageScore',
      render: (v: number | null) => v ? v.toFixed(1) : '-',
    },
  ];

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 4 }}>全校督导工作概览</Title>
        <Text type="secondary">{academicYear} {semester}</Text>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="学院数量" value={colleges.length} prefix={<BankOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="课程总数" value={totalCourses} prefix={<BookOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="听课总次数" value={totalSupervisions} prefix={<FileTextOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="全校平均分"
              value={avgScore ? avgScore.toFixed(1) : '-'}
              suffix={avgScore ? '/ 5.0' : ''}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="各学院督导情况" style={{ marginTop: 24 }}>
        <Table
          columns={columns}
          dataSource={collegeStats}
          rowKey="id"
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default AdminDashboard;
