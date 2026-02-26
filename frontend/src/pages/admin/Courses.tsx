import React, { useEffect, useState } from 'react';
import { Table, Card, Space, Select, Input, Typography } from 'antd';
import { coursesApi, collegesApi } from '../../api';
import { getCurrentSemester, getDayName, getWeekTypeName } from '../../utils';
import type { Course, College } from '../../types';

const { Title, Text } = Typography;

const AdminCourses: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [filters, setFilters] = useState<{
    collegeId?: string;
    campus?: string;
    search?: string;
  }>({});

  const { academicYear, semester } = getCurrentSemester();

  useEffect(() => {
    collegesApi.getAll().then(setColleges).catch(console.error);
  }, []);

  const fetchCourses = async (page = 1) => {
    setLoading(true);
    try {
      const data = await coursesApi.getAll({
        page,
        limit: pagination.pageSize,
        academicYear,
        semester,
        ...filters,
      });
      setCourses(data.data);
      setPagination({ ...pagination, current: page, total: data.total });
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [filters]);

  const columns = [
    {
      title: '课程名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '授课教师',
      dataIndex: 'instructorName',
      key: 'instructor',
      width: 100,
    },
    {
      title: '学院',
      dataIndex: ['college', 'name'],
      key: 'college',
      width: 150,
    },
    {
      title: '上课时间',
      key: 'time',
      width: 120,
      render: (_: any, record: Course) => (
        <span>{getDayName(record.dayOfWeek)} {record.timeSlot}节</span>
      ),
    },
    {
      title: '周次',
      key: 'weeks',
      width: 120,
      render: (_: any, record: Course) => (
        <span>{record.weekPattern} ({getWeekTypeName(record.weekType)})</span>
      ),
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location',
      width: 120,
    },
    {
      title: '校区',
      dataIndex: 'campus',
      key: 'campus',
      width: 80,
    },
    {
      title: '课程性质',
      dataIndex: 'property',
      key: 'property',
      width: 100,
    },
    {
      title: '人数',
      dataIndex: 'studentCount',
      key: 'studentCount',
      width: 60,
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={4} style={{ marginBottom: 4 }}>课程管理</Title>
          <Text type="secondary">{academicYear} {semester}</Text>
        </div>
        <Space>
          <Input.Search
            placeholder="搜索课程名称"
            allowClear
            onSearch={(v) => setFilters({ ...filters, search: v || undefined })}
            style={{ width: 200 }}
          />
          <Select
            placeholder="选择学院"
            allowClear
            style={{ width: 180 }}
            onChange={(v) => setFilters({ ...filters, collegeId: v })}
            options={colleges.map((c) => ({ label: c.name, value: c.id }))}
          />
          <Select
            placeholder="选择校区"
            allowClear
            style={{ width: 120 }}
            onChange={(v) => setFilters({ ...filters, campus: v })}
            options={[
              { label: '下沙校区', value: '下沙校区' },
              { label: '教工路校区', value: '教工路校区' },
            ]}
          />
        </Space>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={courses}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            ...pagination,
            onChange: fetchCourses,
            showTotal: (total) => `共 ${total} 条`,
            showSizeChanger: false,
          }}
        />
      </Card>
    </div>
  );
};

export default AdminCourses;
