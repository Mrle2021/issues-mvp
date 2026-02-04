
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Card, 
  Descriptions, 
  Tag, 
  Timeline, 
  Button, 
  Space, 
  Modal, 
  Form, 
  Input, 
  Upload, 
  Typography, 
  message,
  Spin,
  Empty,
  Divider
} from 'antd';
import { 
  ArrowLeftOutlined, 
  UploadOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined,
  SendOutlined,
  HistoryOutlined,
  PaperClipOutlined,
  PlusOutlined // Fix: Add missing import
} from '@ant-design/icons';
import { Issue, IssueStatus } from '../types';
import { api } from '../services/api';
import { STATUS_MAP, SEVERITY_MAP } from '../constants';
import { useUserRole } from '../App';

const { Title, Text, Paragraph } = Typography;

// Fix: Cast Card as any to bypass JSX signature error in current environment
const AntdCard = Card as any;

const IssueDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { role } = useUserRole();
  const navigate = useNavigate();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'submit' | 'approve' | 'reject' | null>(null);
  const [form] = Form.useForm();

  const fetchDetail = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.getIssueById(id);
      if (data) setIssue(data);
    } catch (err) {
      message.error('加载详情失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleAction = async (values: any) => {
    if (!issue || !modalType) return;
    
    let newStatus: IssueStatus = issue.status;
    let actionLabel = '';
    let type: any = 'submit';

    if (modalType === 'submit') {
      newStatus = 'TO_REVIEW';
      actionLabel = '提交整改';
      type = 'submit';
    } else if (modalType === 'approve') {
      newStatus = 'CLOSED';
      actionLabel = '复验通过';
      type = 'approve';
    } else if (modalType === 'reject') {
      newStatus = 'TO_FIX';
      actionLabel = '驳回整改';
      type = 'reject';
    }

    try {
      const updated = await api.updateIssueStatus(
        issue.id, 
        newStatus, 
        actionLabel, 
        role === 'WORKER' ? '整改负责人' : (role === 'INSPECTOR' ? '复验负责人' : '项目经理'), 
        values.comment,
        type
      );
      setIssue(updated);
      message.success(`${actionLabel}成功`);
      setIsModalOpen(false);
      form.resetFields();
    } catch (err) {
      message.error('操作失败');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spin size="large" /></div>;
  if (!issue) return <Empty description="找不到该问题" />;

  const canSubmit = role === 'WORKER' || role === 'PM';
  const canReview = role === 'INSPECTOR' || role === 'PM';

  const renderActionButtons = () => {
    if (issue.status === 'TO_FIX') {
      return (
        <Button 
          type="primary" 
          icon={<SendOutlined />} 
          disabled={!canSubmit}
          onClick={() => { setModalType('submit'); setIsModalOpen(true); }}
        >
          提交整改
        </Button>
      );
    }
    if (issue.status === 'TO_REVIEW') {
      return (
        <Space>
          <Button 
            type="primary" 
            className="bg-green-600 hover:bg-green-700"
            icon={<CheckCircleOutlined />} 
            disabled={!canReview}
            onClick={() => { setModalType('approve'); setIsModalOpen(true); }}
          >
            复验通过
          </Button>
          <Button 
            danger 
            icon={<CloseCircleOutlined />} 
            disabled={!canReview}
            onClick={() => { setModalType('reject'); setIsModalOpen(true); }}
          >
            驳回整改
          </Button>
        </Space>
      );
    }
    return <Text type="secondary">此问题已关闭，无法执行操作</Text>;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/issues')} />
        <Title level={4} className="m-0">问题详情 - {issue.id}</Title>
        <Tag color={STATUS_MAP[issue.status].color} className="text-sm px-3">{STATUS_MAP[issue.status].label}</Tag>
      </div>

      <AntdCard bordered={false} className="shadow-sm">
        <Descriptions bordered title="基本信息" column={{ xxl: 3, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }}>
          <Descriptions.Item label="问题标题" span={2} labelStyle={{ fontWeight: 'bold' }}>{issue.title}</Descriptions.Item>
          <Descriptions.Item label="严重级别">
            <Tag color={SEVERITY_MAP[issue.severity].color}>{SEVERITY_MAP[issue.severity].label}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="所属项目">{issue.project}</Descriptions.Item>
          <Descriptions.Item label="详细位置">{issue.location}</Descriptions.Item>
          <Descriptions.Item label="责任单位">{issue.responsibleUnit}</Descriptions.Item>
          <Descriptions.Item label="整改人">{issue.rectifier}</Descriptions.Item>
          <Descriptions.Item label="复验人">{issue.inspector}</Descriptions.Item>
          <Descriptions.Item label="截止日期"><Text type="danger">{issue.deadline}</Text></Descriptions.Item>
          <Descriptions.Item label="问题描述" span={3}>
            <Paragraph className="whitespace-pre-wrap">{issue.description}</Paragraph>
          </Descriptions.Item>
        </Descriptions>
      </AntdCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <AntdCard title={<span><HistoryOutlined /> 处理记录</span>} className="md:col-span-2 shadow-sm" bordered={false}>
          <Timeline
            mode="left"
            items={issue.timeline.map(item => ({
              label: item.time,
              children: (
                <div className="mb-4">
                  <div className="font-bold flex items-center gap-2">
                    <span className="text-blue-600">{item.action}</span>
                    <span className="text-xs font-normal text-gray-400">操作人: {item.userName}</span>
                  </div>
                  {item.comment && (
                    <div className="mt-1 p-2 bg-gray-50 rounded border border-gray-100 italic text-gray-600">
                      备注：{item.comment}
                    </div>
                  )}
                </div>
              ),
              color: item.type === 'approve' ? 'green' : (item.type === 'reject' ? 'red' : 'blue')
            }))}
          />
        </AntdCard>

        <AntdCard title={<span><PaperClipOutlined /> 附件证据</span>} className="shadow-sm" bordered={false}>
          <Upload
            listType="picture-card"
            fileList={issue.attachments as any}
            showUploadList={{ showRemoveIcon: false }}
          >
            {role !== 'CLOSED' && issue.status !== 'CLOSED' && (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>添加</div>
              </div>
            )}
          </Upload>
          {issue.attachments.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无附件" />}
        </AntdCard>
      </div>

      <div className="fixed bottom-0 left-[200px] right-0 h-16 bg-white border-t border-gray-200 px-8 flex items-center justify-between shadow-[0_-2px_8px_rgba(0,0,0,0.05)] z-10">
        <div>
           <Text type="secondary">当前角色：</Text>
           <Tag>{role}</Tag>
        </div>
        <Space size="middle">
          {renderActionButtons()}
          <Button onClick={() => navigate('/issues')}>返回列表</Button>
        </Space>
      </div>

      <Modal
        title={modalType === 'submit' ? '提交整改申请' : (modalType === 'approve' ? '复验通过' : '驳回整改')}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        okText="确定"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleAction}>
          <Form.Item 
            name="comment" 
            label={modalType === 'submit' ? '整改说明' : '审核意见'} 
            rules={[{ required: modalType === 'reject', message: '驳回必须填写原因' }]}
          >
            <Input.TextArea rows={4} placeholder="请输入相关备注说明..." />
          </Form.Item>
          {modalType === 'submit' && (
            <Form.Item label="现场照片" valuePropName="fileList">
              <Upload listType="picture" beforeUpload={() => false}>
                <Button icon={<UploadOutlined />}>点击上传图片</Button>
              </Upload>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default IssueDetail;
