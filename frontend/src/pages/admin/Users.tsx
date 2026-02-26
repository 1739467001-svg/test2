import React, { useEffect, useState } from 'react';
import {
  Card, Table, Button, Space, Modal, Form, Input, Select, Tag, message, Typography, Popconfirm,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, KeyOutlined } from '@ant-design/icons';
import { usersApi, collegesApi } from '../../api';
import { getRoleName, getRoleColor } from '../../utils';
import type { User, College, Role } from '../../types';

const { Title } = Typography;

const UsersPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<string | undefined>();
  const [form] = Form.useForm();
  const [filters, setFilters] = useState<{ role?: Role; search?: string }>({});

  useEffect(() => {
    collegesApi.getAll().then(setColleges).catch(console.error);
  }, []);

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const data = await usersApi.getAll({
        page,
        limit: pagination.pageSize,
        ...filters,
      });
      setUsers(data.data);
      setPagination({ ...pagination, current: page, total: data.total });
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const handleSubmit = async (values: any) => {
    try {
      if (editingUser) {
        await usersApi.update(editingUser.id, values);
        message.success('更新成功');
      } else {
        await usersApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingUser(null);
      fetchUsers(pagination.current);
    } catch (error: any) {
      message.error(error.message || '操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await usersApi.delete(id);
      message.success('删除成功');
      fetchUsers(pagination.current);
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleResetPassword = async (id: string) => {
    try {
      await usersApi.resetPassword(id, '123456');
      message.success('密码已重置为 123456');
    } catch (error: any) {
      message.error(error.message || '重置失败');
    }
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setSelectedRole(user.role);
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      role: user.role,
      collegeId: user.collegeId,
    });
    setModalVisible(true);
  };

  const columns = [
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: Role) => <Tag color={getRoleColor(role)}>{getRoleName(role)}</Tag>,
    },
    {
      title: '所属学院',
      dataIndex: ['college', 'name'],
      key: 'college',
      render: (v: string) => v || '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: User) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(record)}>
            编辑
          </Button>
          <Popconfirm title="确定重置密码为 123456？" onConfirm={() => handleResetPassword(record.id)}>
            <Button size="small" icon={<KeyOutlined />}>重置密码</Button>
          </Popconfirm>
          <Popconfirm title="确定删除此用户？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0 }}>用户管理</Title>
        <Space>
          <Input.Search
            placeholder="搜索姓名或邮箱"
            allowClear
            onSearch={(v) => setFilters({ ...filters, search: v || undefined })}
            style={{ width: 200 }}
          />
          <Select
            placeholder="筛选角色"
            allowClear
            style={{ width: 120 }}
            onChange={(v) => setFilters({ ...filters, role: v })}
            options={[
              { label: '督导老师', value: 'SUPERVISOR' },
              { label: '授课教师', value: 'INSTRUCTOR' },
              { label: '教学秘书', value: 'ACADEMIC_SECRETARY' },
              { label: '超级管理员', value: 'SUPER_ADMIN' },
            ]}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingUser(null);
              setSelectedRole(undefined);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            添加用户
          </Button>
        </Space>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            onChange: fetchUsers,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '添加用户'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingUser(null);
          setSelectedRole(undefined);
          form.resetFields();
        }}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱' },
            ]}
          >
            <Input />
          </Form.Item>
          {!editingUser && (
            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少6位' }]}
            >
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item name="role" label="角色" rules={[{ required: true, message: '请选择角色' }]}>
            <Select
              onChange={(v) => setSelectedRole(v)}
              options={[
                { label: '督导老师', value: 'SUPERVISOR' },
                { label: '授课教师', value: 'INSTRUCTOR' },
                { label: '教学秘书', value: 'ACADEMIC_SECRETARY' },
                { label: '超级管理员', value: 'SUPER_ADMIN' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="collegeId"
            label="所属学院"
            rules={[{
              required: selectedRole === 'ACADEMIC_SECRETARY' || selectedRole === 'INSTRUCTOR',
              message: '该角色必须选择所属学院',
            }]}
          >
            <Select
              allowClear
              placeholder={selectedRole === 'ACADEMIC_SECRETARY' || selectedRole === 'INSTRUCTOR' ? '请选择学院（必选）' : '选择学院（可选）'}
              options={colleges.map((c) => ({ label: c.name, value: c.id }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UsersPage;
