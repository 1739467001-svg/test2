import React, { useEffect, useState } from 'react';
import {
  Card, Tabs, Table, Button, Modal, Form, Input, InputNumber, Select, Space, Typography, Tag, Popconfirm, message,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { collegesApi, commonProblemsApi, semesterTasksApi } from '../../api';
import { getCurrentSemester } from '../../utils';
import type { College, CommonProblem, SemesterTask } from '../../types';

const { Title } = Typography;

const AdminSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('semester');

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>系统设置</Title>

      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
          { key: 'semester', label: '学期任务', children: <SemesterTaskSettings /> },
          { key: 'colleges', label: '学院管理', children: <CollegeSettings /> },
          { key: 'problems', label: '常见问题', children: <CommonProblemSettings /> },
        ]} />
      </Card>
    </div>
  );
};

// 学期任务设置
const SemesterTaskSettings: React.FC = () => {
  const [tasks, setTasks] = useState<SemesterTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const { academicYear, semester } = getCurrentSemester();

  const fetchTasks = async () => {
    try {
      const data = await semesterTasksApi.getAll();
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleSubmit = async (values: any) => {
    try {
      await semesterTasksApi.createOrUpdate(values);
      message.success('保存成功');
      setModalVisible(false);
      form.resetFields();
      fetchTasks();
    } catch (error: any) {
      message.error(error.message || '保存失败');
    }
  };

  const columns = [
    { title: '学年', dataIndex: 'academicYear', key: 'academicYear' },
    { title: '学期', dataIndex: 'semester', key: 'semester' },
    { title: '任务数量', dataIndex: 'taskCount', key: 'taskCount', render: (v: number) => `${v} 次` },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => {
          form.setFieldsValue({ academicYear, semester, taskCount: 9 });
          setModalVisible(true);
        }}>
          设置任务
        </Button>
      </div>

      <Table columns={columns} dataSource={tasks} rowKey="id" loading={loading} pagination={false} />

      <Modal
        title="设置学期任务"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="academicYear" label="学年" rules={[{ required: true }]}>
            <Input placeholder="如：2025-2026" />
          </Form.Item>
          <Form.Item name="semester" label="学期" rules={[{ required: true }]}>
            <Select options={[
              { label: '第一学期', value: '第一学期' },
              { label: '第二学期', value: '第二学期' },
            ]} />
          </Form.Item>
          <Form.Item name="taskCount" label="任务数量" rules={[{ required: true }]}>
            <InputNumber min={1} max={50} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// 学院管理
const CollegeSettings: React.FC = () => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCollege, setEditingCollege] = useState<College | null>(null);
  const [form] = Form.useForm();

  const fetchColleges = async () => {
    try {
      const data = await collegesApi.getAll();
      setColleges(data);
    } catch (error) {
      console.error('Failed to fetch colleges:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, []);

  const handleSubmit = async (values: { name: string }) => {
    try {
      if (editingCollege) {
        await collegesApi.update(editingCollege.id, values.name);
        message.success('更新成功');
      } else {
        await collegesApi.create(values.name);
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingCollege(null);
      fetchColleges();
    } catch (error: any) {
      message.error(error.message || '操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await collegesApi.delete(id);
      message.success('删除成功');
      fetchColleges();
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const columns = [
    { title: '学院名称', dataIndex: 'name', key: 'name' },
    { title: '用户数', dataIndex: ['_count', 'users'], key: 'users', render: (v: number) => v || 0 },
    { title: '课程数', dataIndex: ['_count', 'courses'], key: 'courses', render: (v: number) => v || 0 },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: College) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => {
            setEditingCollege(record);
            form.setFieldsValue({ name: record.name });
            setModalVisible(true);
          }}>编辑</Button>
          <Popconfirm title="确定删除此学院？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => {
          setEditingCollege(null);
          form.resetFields();
          setModalVisible(true);
        }}>
          添加学院
        </Button>
      </div>

      <Table columns={columns} dataSource={colleges} rowKey="id" loading={loading} pagination={false} />

      <Modal
        title={editingCollege ? '编辑学院' : '添加学院'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingCollege(null); form.resetFields(); }}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="学院名称" rules={[{ required: true, message: '请输入学院名称' }]}>
            <Input placeholder="如：计算机科学与技术学院" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// 常见问题管理
const CommonProblemSettings: React.FC = () => {
  const [problems, setProblems] = useState<CommonProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProblem, setEditingProblem] = useState<CommonProblem | null>(null);
  const [form] = Form.useForm();

  const categories = ['教学内容', '教学方法', '教师表现', '学生管理', '教学设施'];

  const fetchProblems = async () => {
    try {
      const data = await commonProblemsApi.getAll();
      setProblems(data);
    } catch (error) {
      console.error('Failed to fetch problems:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  const handleSubmit = async (values: any) => {
    try {
      if (editingProblem) {
        await commonProblemsApi.update(editingProblem.id, values);
        message.success('更新成功');
      } else {
        await commonProblemsApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingProblem(null);
      fetchProblems();
    } catch (error: any) {
      message.error(error.message || '操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await commonProblemsApi.delete(id);
      message.success('删除成功');
      fetchProblems();
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleToggleActive = async (problem: CommonProblem) => {
    try {
      await commonProblemsApi.update(problem.id, { isActive: !problem.isActive });
      message.success(problem.isActive ? '已禁用' : '已启用');
      fetchProblems();
    } catch (error: any) {
      message.error(error.message || '操作失败');
    }
  };

  const columns = [
    { title: '问题描述', dataIndex: 'content', key: 'content' },
    { title: '分类', dataIndex: 'category', key: 'category' },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (v: boolean) => <Tag color={v ? 'success' : 'default'}>{v ? '启用' : '禁用'}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: CommonProblem) => (
        <Space>
          <Button size="small" onClick={() => handleToggleActive(record)}>
            {record.isActive ? '禁用' : '启用'}
          </Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => {
            setEditingProblem(record);
            form.setFieldsValue(record);
            setModalVisible(true);
          }}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => {
          setEditingProblem(null);
          form.resetFields();
          setModalVisible(true);
        }}>
          添加问题
        </Button>
      </div>

      <Table columns={columns} dataSource={problems} rowKey="id" loading={loading} pagination={false} />

      <Modal
        title={editingProblem ? '编辑问题' : '添加问题'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingProblem(null); form.resetFields(); }}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ isActive: true }}>
          <Form.Item name="content" label="问题描述" rules={[{ required: true, message: '请输入问题描述' }]}>
            <Input placeholder="如：内容偏离大纲" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select options={categories.map(c => ({ label: c, value: c }))} />
          </Form.Item>
          <Form.Item name="isActive" label="状态" valuePropName="checked" hidden>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminSettings;
