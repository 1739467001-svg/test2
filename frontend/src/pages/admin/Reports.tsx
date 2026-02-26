import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Table, Button, Typography, Spin, Select, Space } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { reportsApi, collegesApi } from '../../api';
import { getCurrentSemester } from '../../utils';
import type { College } from '../../types';

const { Title, Text } = Typography;

const AdminReports: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [collegeStats, setCollegeStats] = useState<any[]>([]);
  const [supervisorStats, setSupervisorStats] = useState<any[]>([]);
  const [problemStats, setProblemStats] = useState<any[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [selectedCollegeId, setSelectedCollegeId] = useState<string | undefined>();
  const [exporting, setExporting] = useState(false);

  const { academicYear, semester } = getCurrentSemester();

  useEffect(() => {
    collegesApi.getAll().then(setColleges).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [college, supervisors, problems] = await Promise.all([
          reportsApi.getCollegeStats(academicYear, semester),
          reportsApi.getSupervisorStats({ academicYear, semester, collegeId: selectedCollegeId }),
          reportsApi.getCommonProblemStats({ academicYear, semester, collegeId: selectedCollegeId }),
        ]);
        setCollegeStats(college);
        setSupervisorStats(supervisors);
        setProblemStats(problems);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [academicYear, semester, selectedCollegeId]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await reportsApi.exportReport({ academicYear, semester, collegeId: selectedCollegeId });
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

  const collegeColumns = [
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

  const supervisorColumns = [
    { title: '督导老师', dataIndex: 'name', key: 'name' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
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
          <Title level={4} style={{ marginBottom: 4 }}>全校报表</Title>
          <Text type="secondary">{academicYear} {semester}</Text>
        </div>
        <Space>
          <Select
            placeholder="筛选学院"
            allowClear
            style={{ width: 200 }}
            value={selectedCollegeId}
            onChange={setSelectedCollegeId}
            options={colleges.map((c) => ({ label: c.name, value: c.id }))}
          />
          <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport} loading={exporting}>
            导出报表
          </Button>
        </Space>
      </div>

      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="各学院督导情况">
            <Table
              columns={collegeColumns}
              dataSource={collegeStats}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="督导任务完成情况">
            <Table
              columns={supervisorColumns}
              dataSource={supervisorStats}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ y: 300 }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="常见问题统计 (Top 10)">
            <Table
              columns={problemColumns}
              dataSource={problemStats.slice(0, 10)}
              rowKey={(r) => r.problem?.id}
              pagination={false}
              size="small"
              scroll={{ y: 300 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminReports;
