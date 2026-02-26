import React, { useState, useEffect } from 'react';
import { Card, Upload, Table, Typography, message, Alert } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { coursesApi } from '../../api';

const { Title, Text } = Typography;
const { Dragger } = Upload;

const ImportPage: React.FC = () => {
  const [uploading, setUploading] = useState(false);
  const [importResult, setImportResult] = useState<{
    successCount: number;
    failureCount: number;
    errors: any[];
  } | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await coursesApi.getImportHistory({ limit: 10 });
      setHistory(data.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    setImportResult(null);
    try {
      const result = await coursesApi.import(file);
      setImportResult(result);
      if (result.successCount > 0) {
        message.success(`成功导入 ${result.successCount} 条课程`);
      }
      if (result.failureCount > 0) {
        message.warning(`${result.failureCount} 条导入失败`);
      }
      fetchHistory();
    } catch (error: any) {
      message.error(error.message || '导入失败');
    } finally {
      setUploading(false);
    }
  };

  const uploadProps: UploadProps = {
    name: 'file',
    accept: '.xls,.xlsx',
    showUploadList: false,
    beforeUpload: (file) => {
      handleUpload(file);
      return false;
    },
  };

  const historyColumns = [
    { title: '文件名', dataIndex: 'fileName', key: 'fileName' },
    { title: '操作人', dataIndex: 'operatorName', key: 'operatorName' },
    { title: '总条数', dataIndex: 'totalCount', key: 'totalCount' },
    {
      title: '成功',
      dataIndex: 'successCount',
      key: 'successCount',
      render: (v: number) => <Text type="success">{v}</Text>,
    },
    {
      title: '失败',
      dataIndex: 'failureCount',
      key: 'failureCount',
      render: (v: number) => v > 0 ? <Text type="danger">{v}</Text> : v,
    },
    {
      title: '导入时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => new Date(v).toLocaleString(),
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>课表导入</Title>

      <Card style={{ marginBottom: 24 }}>
        <Dragger {...uploadProps} disabled={uploading}>
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p className="ant-upload-hint">
            支持 .xls 和 .xlsx 格式的 Excel 文件
          </p>
        </Dragger>

        {uploading && (
          <Alert message="正在导入，请稍候..." type="info" showIcon style={{ marginTop: 16 }} />
        )}

        {importResult && (
          <div style={{ marginTop: 16 }}>
            <Alert
              message={`导入完成：成功 ${importResult.successCount} 条，失败 ${importResult.failureCount} 条`}
              type={importResult.failureCount > 0 ? 'warning' : 'success'}
              showIcon
            />
            {importResult.errors.length > 0 && (
              <Card size="small" title="错误详情" style={{ marginTop: 16 }}>
                <Table
                  size="small"
                  dataSource={importResult.errors}
                  columns={[
                    { title: '行号', dataIndex: 'row', key: 'row' },
                    { title: '字段', dataIndex: 'field', key: 'field' },
                    { title: '错误信息', dataIndex: 'message', key: 'message' },
                  ]}
                  rowKey={(_, i) => i!.toString()}
                  pagination={false}
                  scroll={{ y: 200 }}
                />
              </Card>
            )}
          </div>
        )}
      </Card>

      <Card title="导入历史">
        <Table
          columns={historyColumns}
          dataSource={history}
          rowKey="id"
          loading={loadingHistory}
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default ImportPage;
