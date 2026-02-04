
import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Tag, 
  Button, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Space, 
  Card, 
  Drawer,
  message
} from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Issue, IssueStatus, Severity } from '../types';
import { api } from '../services/api';
import { STATUS_MAP, SEVERITY_MAP, PROJECTS, UNITS, RECTIFIERS, INSPECTORS } from '../constants';

const { RangePicker } = DatePicker;

// Cast Card to any to fix "does not have any construct or call signatures" error
const AntdCard = Card as any;

const IssuesList: React.FC = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();
  const navigate = useNavigate();

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const data = await api.getIssues();
      setIssues(data);
    } catch (err) {
      message.error('加载列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleCreate = async (values: any) => {
    try {
      await api.createIssue(values);
      message.success('问题已创建');
      setIsDrawerOpen(false);
      form.resetFields();
      fetchIssues();
    } catch (err) {
      message.error('创建失败');
    }
  };

  const columns = [
    {
      title: '编号',
      dataIndex: 'id',
      key: 'id',
      width: 150,
    },
    {
      title: '问题标题',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Issue) => (
        <a onClick={() => navigate(`/issues/${record.id}`)} className="font-medium text-blue-600">
          {text}
        </a>
      ),
    },
    {
      title: '项目 / 工点',
      key: 'projectLocation',
      render: (_: any, record: Issue) => (
        <div>
          <div className="text-gray-800">{record.project}</div>
          <div className="text-xs text-gray-400">{record.location}</div>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: IssueStatus) => (
        <Tag color={STATUS_MAP[status].color}>{STATUS_MAP[status].label}</Tag>
      ),
    },
    {
      title: '责任单位',
      dataIndex: 'responsibleUnit',
      key: 'responsibleUnit',
    },
    {
      title: '整改人',
      dataIndex: 'rectifier',
      key: 'rectifier',
    },
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      render: (sev: Severity) => (
        <Tag color={SEVERITY_MAP[sev].color}>{SEVERITY_MAP[sev].label}</Tag>
      ),
    },
    {
      title: '截止日期',
      dataIndex: 'deadline',
      key: 'deadline',
      render: (date: string) => <span className="text-gray-500">{date}</span>,
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date: string) => <span className="text-xs text-gray-400">{date}</span>,
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right' as const,
      width: 100,
      render: (_: any, record: Issue) => (
        <Button 
          type="link" 
          icon={<EyeOutlined />} 
          onClick={() => navigate(`/issues/${record.id}`)}
        >
          查看
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <AntdCard bordered={false} className="shadow-sm">
        <Form
          form={filterForm}
          layout="inline"
          className="flex flex-wrap gap-y-4"
        >
          <Form.Item name="project" className="mb-0">
            {/* Fix: use options prop to avoid Select.Option signature error */}
            <Select 
              placeholder="所有项目" 
              style={{ width: 160 }} 
              allowClear
              options={PROJECTS.map(p => ({ label: p, value: p }))}
            />
          </Form.Item>
          <Form.Item name="status" className="mb-0">
            <Select 
              mode="multiple" 
              placeholder="筛选状态" 
              style={{ minWidth: 160 }} 
              allowClear
              options={Object.entries(STATUS_MAP).map(([key, val]) => ({ label: val.label, value: key }))}
            />
          </Form.Item>
          <Form.Item name="responsibleUnit" className="mb-0">
             <Select 
              placeholder="责任单位" 
              style={{ width: 140 }} 
              allowClear
              options={UNITS.map(u => ({ label: u, value: u }))}
            />
          </Form.Item>
          <Form.Item name="dateRange" className="mb-0">
            <RangePicker />
          </Form.Item>
          <Form.Item name="keyword" className="mb-0">
            <Input prefix={<SearchOutlined />} placeholder="搜索标题/编号" />
          </Form.Item>
          <Form.Item className="mb-0">
            <Button type="primary">查询</Button>
          </Form.Item>
        </Form>
      </AntdCard>

      <AntdCard 
        bordered={false} 
        className="shadow-sm"
        title="问题列表"
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => setIsDrawerOpen(true)}
          >
            新建问题
          </Button>
        }
      >
        <Table 
          columns={columns} 
          dataSource={issues} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1100 }}
        />
      </AntdCard>

      <Drawer
        title="新建整改问题"
        width={560}
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
        extra={
          <Space>
            <Button onClick={() => setIsDrawerOpen(false)}>取消</Button>
            <Button onClick={() => form.submit()} type="primary">确认提交</Button>
          </Space>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
          initialValues={{ severity: 'MEDIUM' }}
        >
          <Form.Item name="title" label="问题简述" rules={[{ required: true }]}>
            <Input placeholder="请输入问题标题" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="project" label="所属项目" rules={[{ required: true }]}>
              <Select 
                placeholder="请选择项目"
                options={PROJECTS.map(p => ({ label: p, value: p }))}
              />
            </Form.Item>
            <Form.Item name="location" label="工点/位置" rules={[{ required: true }]}>
              <Input placeholder="请输入详细位置" />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <Form.Item name="responsibleUnit" label="责任单位" rules={[{ required: true }]}>
              <Select 
                placeholder="请选择责任单位"
                options={UNITS.map(u => ({ label: u, value: u }))}
              />
            </Form.Item>
             <Form.Item name="severity" label="严重级别" rules={[{ required: true }]}>
              <Select
                options={Object.entries(SEVERITY_MAP).map(([key, val]) => ({ label: val.label, value: key }))}
              />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="rectifier" label="整改人" rules={[{ required: true }]}>
              <Select 
                placeholder="选择整改人"
                options={RECTIFIERS.map(r => ({ label: r, value: r }))}
              />
            </Form.Item>
            <Form.Item name="inspector" label="复验人" rules={[{ required: true }]}>
              <Select 
                placeholder="选择复验人"
                options={INSPECTORS.map(i => ({ label: i, value: i }))}
              />
            </Form.Item>
          </div>
          <Form.Item name="deadline" label="截止日期" rules={[{ required: true }]}>
            <DatePicker className="w-full" />
          </Form.Item>
          <Form.Item name="description" label="详细描述">
            <Input.TextArea rows={4} placeholder="请详细说明问题情况..." />
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default IssuesList;
