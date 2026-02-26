import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Form, Rate, Input, Button, Space, Typography, Descriptions, Checkbox, message, Spin, Row, Col,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { supervisionsApi, commonProblemsApi } from '../../api';
import { getDayName } from '../../utils';
import type { Supervision, CommonProblem } from '../../types';

const { Title, Text } = Typography;
const { TextArea } = Input;

const scoreLabels = ['很差', '较差', '一般', '良好', '优秀'];

const EvaluateForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [supervision, setSupervision] = useState<Supervision | null>(null);
  const [commonProblems, setCommonProblems] = useState<CommonProblem[]>([]);
  const [selectedProblems, setSelectedProblems] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [supervisionData, problemsData] = await Promise.all([
          supervisionsApi.getById(id!),
          commonProblemsApi.getAll(true),
        ]);
        setSupervision(supervisionData);
        setCommonProblems(problemsData);
        setSelectedProblems(supervisionData.commonProblemIds || []);

        if (supervisionData.status === 'COMPLETED') {
          form.setFieldsValue({
            demeanorScore: supervisionData.demeanorScore,
            studentScore: supervisionData.studentScore,
            contentScore: supervisionData.contentScore,
            processScore: supervisionData.processScore,
            highlights: supervisionData.highlights,
            suggestions: supervisionData.suggestions,
          });
        }
      } catch (error) {
        message.error('加载数据失败');
        navigate('/supervisor/evaluations');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      await supervisionsApi.submit(id!, {
        ...values,
        commonProblemIds: selectedProblems,
      });
      message.success('评价提交成功');
      navigate('/supervisor/evaluations');
    } catch (error: any) {
      message.error(error.message || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    const values = form.getFieldsValue();
    try {
      await supervisionsApi.update(id!, {
        ...values,
        commonProblemIds: selectedProblems,
      });
      message.success('草稿已保存');
    } catch (error: any) {
      message.error(error.message || '保存失败');
    }
  };

  const groupedProblems = commonProblems.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {} as Record<string, CommonProblem[]>);

  const isCompleted = supervision?.status === 'COMPLETED';

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  return (
    <div>
      <Space style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/supervisor/evaluations')}>
          返回
        </Button>
        <Title level={4} style={{ margin: 0 }}>
          {isCompleted ? '查看评价' : '填写评价'}
        </Title>
      </Space>

      {supervision && (
        <Card style={{ marginBottom: 24 }}>
          <Descriptions column={{ xs: 1, sm: 2, md: 4 }} size="small">
            <Descriptions.Item label="课程名称">{supervision.course.name}</Descriptions.Item>
            <Descriptions.Item label="授课教师">{supervision.course.instructorName}</Descriptions.Item>
            <Descriptions.Item label="上课时间">
              {getDayName(supervision.course.dayOfWeek)} 第{supervision.course.timeSlot}节
            </Descriptions.Item>
            <Descriptions.Item label="上课地点">{supervision.course.location}</Descriptions.Item>
            <Descriptions.Item label="课程性质">{supervision.course.property}</Descriptions.Item>
            <Descriptions.Item label="选课人数">{supervision.course.studentCount}人</Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      <Form form={form} layout="vertical" onFinish={handleSubmit} disabled={isCompleted}>
        <Card title="量化评分 (1-5分)" style={{ marginBottom: 24 }}>
          <Row gutter={24}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="demeanorScore"
                label="教师风范"
                rules={[{ required: true, message: '请评分' }]}
              >
                <Rate tooltips={scoreLabels} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="studentScore"
                label="学生状态"
                rules={[{ required: true, message: '请评分' }]}
              >
                <Rate tooltips={scoreLabels} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="contentScore"
                label="课程内容"
                rules={[{ required: true, message: '请评分' }]}
              >
                <Rate tooltips={scoreLabels} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="processScore"
                label="教学过程"
                rules={[{ required: true, message: '请评分' }]}
              >
                <Rate tooltips={scoreLabels} />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="常见问题 (可多选)" style={{ marginBottom: 24 }}>
          {Object.entries(groupedProblems).map(([category, problems]) => (
            <div key={category} style={{ marginBottom: 16 }}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>{category}</Text>
              <Checkbox.Group
                value={selectedProblems}
                onChange={(values) => setSelectedProblems(values as string[])}
                disabled={isCompleted}
              >
                <Space wrap>
                  {problems.map((p) => (
                    <Checkbox key={p.id} value={p.id}>
                      {p.content}
                    </Checkbox>
                  ))}
                </Space>
              </Checkbox.Group>
            </div>
          ))}
        </Card>

        <Card title="开放性建议" style={{ marginBottom: 24 }}>
          <Form.Item
            name="highlights"
            label="课程亮点"
            rules={[{ required: true, message: '请填写课程亮点' }]}
          >
            <TextArea rows={3} placeholder="请描述本次课程的亮点和优秀之处..." />
          </Form.Item>
          <Form.Item
            name="suggestions"
            label="不足与建议"
            rules={[{ required: true, message: '请填写不足与建议' }]}
          >
            <TextArea rows={3} placeholder="请描述本次课程的不足之处及改进建议..." />
          </Form.Item>
        </Card>

        {!isCompleted && (
          <Space>
            <Button onClick={handleSaveDraft}>保存草稿</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              提交评价
            </Button>
          </Space>
        )}
      </Form>
    </div>
  );
};

export default EvaluateForm;
