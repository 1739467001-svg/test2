import React, { useEffect, useState } from 'react';
import { Table, Card, Tag, Typography, Space, Rate, Modal, Descriptions } from 'antd';
import { supervisionsApi } from '../../api';
import { getCurrentSemester, getDayName } from '../../utils';
import { SupervisionStatus, type Supervision } from '../../types';

const { Title, Text } = Typography;

const InstructorEvaluations: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [supervisions, setSupervisions] = useState<Supervision[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [selectedSupervision, setSelectedSupervision] = useState<Supervision | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const { academicYear, semester } = getCurrentSemester();

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const data = await supervisionsApi.getAll({
        page,
        limit: pagination.pageSize,
        status: SupervisionStatus.COMPLETED,
        academicYear,
        semester,
      });
      setSupervisions(data.data);
      setPagination({ ...pagination, current: page, total: data.total });
    } catch (error) {
      console.error('Failed to fetch evaluations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    {
      title: '课程名称',
      dataIndex: ['course', 'name'],
      key: 'courseName',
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
      title: '督导老师',
      dataIndex: ['supervisor', 'name'],
      key: 'supervisor',
    },
    {
      title: '综合评分',
      dataIndex: 'overallScore',
      key: 'score',
      render: (score: number) => (
        <Tag color="blue">{score.toFixed(1)} 分</Tag>
      ),
    },
    {
      title: '评价时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: (v: string) => v ? new Date(v).toLocaleDateString() : '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Supervision) => (
        <a onClick={() => {
          setSelectedSupervision(record);
          setModalVisible(true);
        }}>
          查看详情
        </a>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>收到的评价</Title>
        <Text type="secondary">{academicYear} {semester}</Text>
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
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title="评价详情"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        {selectedSupervision && (
          <div>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="课程名称" span={2}>
                {selectedSupervision.course.name}
              </Descriptions.Item>
              <Descriptions.Item label="上课时间">
                {getDayName(selectedSupervision.course.dayOfWeek)} 第{selectedSupervision.course.timeSlot}节
              </Descriptions.Item>
              <Descriptions.Item label="上课地点">
                {selectedSupervision.course.location}
              </Descriptions.Item>
              <Descriptions.Item label="督导老师">
                {selectedSupervision.supervisor.name}
              </Descriptions.Item>
              <Descriptions.Item label="评价时间">
                {selectedSupervision.submittedAt ? new Date(selectedSupervision.submittedAt).toLocaleString() : '-'}
              </Descriptions.Item>
            </Descriptions>

            <Card size="small" title="量化评分" style={{ marginBottom: 16 }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>教师风范</Text>
                  <Rate disabled value={selectedSupervision.demeanorScore || 0} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>学生状态</Text>
                  <Rate disabled value={selectedSupervision.studentScore || 0} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>课程内容</Text>
                  <Rate disabled value={selectedSupervision.contentScore || 0} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>教学过程</Text>
                  <Rate disabled value={selectedSupervision.processScore || 0} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: 8 }}>
                  <Text strong>综合评分</Text>
                  <Text strong style={{ color: '#1890ff', fontSize: 18 }}>
                    {selectedSupervision.overallScore?.toFixed(1)} 分
                  </Text>
                </div>
              </Space>
            </Card>

            {selectedSupervision.highlights && (
              <Card size="small" title="课程亮点" style={{ marginBottom: 16 }}>
                <Text style={{ color: '#52c41a' }}>{selectedSupervision.highlights}</Text>
              </Card>
            )}

            {selectedSupervision.suggestions && (
              <Card size="small" title="不足与建议">
                <Text style={{ color: '#faad14' }}>{selectedSupervision.suggestions}</Text>
              </Card>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default InstructorEvaluations;
