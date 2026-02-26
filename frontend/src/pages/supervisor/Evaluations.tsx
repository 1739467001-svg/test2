import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Card, Tag, Button, Space, Select, Typography, message } from 'antd';
import { supervisionsApi } from '../../api';
import { getCurrentSemester, getDayName } from '../../utils';
import type { Supervision, SupervisionStatus } from '../../types';

const { Title } = Typography;

const EvaluationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [supervisions, setSupervisions] = useState<Supervision[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [statusFilter, setStatusFilter] = useState<SupervisionStatus | undefined>();

  const { academicYear, semester } = getCurrentSemester();

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const data = await supervisionsApi.getAll({
        page,
        limit: pagination.pageSize,
        status: statusFilter,
        academicYear,
        semester,
      });
      setSupervisions(data.data);
      setPagination({ ...pagination, current: page, total: data.total });
    } catch (error) {
      console.error('Failed to fetch supervisions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleDelete = async (id: string) => {
    try {
      await supervisionsApi.delete(id);
      message.success('删除成功');
      fetchData(pagination.current);
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const columns = [
    {
      title: '课程名称',
      dataIndex: ['course', 'name'],
      key: 'courseName',
    },
    {
      title: '授课教师',
      dataIndex: ['course', 'instructorName'],
      key: 'instructor',
    },
    {
      title: '上课时间',
      key: 'time',
      render: (_: any, record: Supervision) => (
        <span>{getDayName(record.course.dayOfWeek)} 第{record.course.timeSlot}节</span>
      ),
    },
    {
      title: '地点',
      dataIndex: ['course', 'location'],
      key: 'location',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: SupervisionStatus) => (
        <Tag color={status === 'COMPLETED' ? 'success' : 'warning'}>
          {status === 'COMPLETED' ? '已完成' : '待评价'}
        </Tag>
      ),
    },
    {
      title: '评分',
      dataIndex: 'overallScore',
      key: 'score',
      render: (score: number | null) => score ? `${score.toFixed(1)} 分` : '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Supervision) => (
        <Space>
          <Button
            type={record.status === 'PENDING' ? 'primary' : 'default'}
            size="small"
            onClick={() => navigate(`/supervisor/evaluate/${record.id}`)}
          >
            {record.status === 'PENDING' ? '去评价' : '查看'}
          </Button>
          {record.status === 'PENDING' && (
            <Button size="small" danger onClick={() => handleDelete(record.id)}>
              删除
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0 }}>我的评价</Title>
        <Select
          placeholder="筛选状态"
          allowClear
          style={{ width: 120 }}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: '待评价', value: 'PENDING' },
            { label: '已完成', value: 'COMPLETED' },
          ]}
        />
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={supervisions}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            onChange: fetchData,
            showSizeChanger: false,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>
    </div>
  );
};

export default EvaluationsPage;
