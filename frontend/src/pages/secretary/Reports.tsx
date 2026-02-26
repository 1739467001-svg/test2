import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Table, Button, Typography, Spin } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { reportsApi } from '../../api';
import { useAuthStore } from '../../stores';
import { getCurrentSemester } from '../../utils';

const { Title, Text } = Typography;

const ReportsPage: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [supervisorStats, setSupervisorStats] = useState<any[]>([]);
  const [problemStats, setProblemStats] = useState<any[]>([]);
  const [exporting, setExporting] = useState(false);

  const { academicYear, semester } = getCurrentSemester();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [supervisors, problems] = await Promise.all([
          reportsApi.getSupervisorStats({ academicYear, semester }),
          reportsApi.getCommonProblemStats({ academicYear, semester }),
        ]);
        setSupervisorStats(supervisors);
        setProblemStats(problems);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [academicYear, semester]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await reportsApi.exportReport({ academicYear, semester });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `督导报表_${academicYear}_${semester}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const supervisorColumns = [
    { title: '督导老师', dataIndex: 'name', key: 'name' },
    { title: '完成次数', dataIndex: 'completed', key: 'completed' },
    { title: '任务总数', dataIndex: 'total', key: 'total' },
    {
      title: '完成率',
      dataIndex: 'percentage',
      key: 'percentage',
      render: (v: number) => `${v}%`,
    },
  ];

  const problemColumns = [
    { title: '问题', dataIndex: ['problem', 'content'], key: 'content' },
    { title: '分类', dataIndex: ['problem', 'category'], key: 'category' },
    { title: '出现次数', dataIndex: 'count', key: 'count' },
  ];

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={4} style={{ marginBottom: 4 }}>数据报表</Title>
          <Text type="secondary">{user?.college?.name} · {academicYear} {semester}</Text>
        </div>
        <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport} loading={exporting}>
          导出报表
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card title="督导任务完成情况">
            <Table
              columns={supervisorColumns}
              dataSource={supervisorStats}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="常见问题统计">
            <Table
              columns={problemColumns}
              dataSource={problemStats.slice(0, 10)}
              rowKey={(r) => r.problem?.id}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ReportsPage;
