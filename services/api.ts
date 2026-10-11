
import { Issue, IssueStatus, CreateIssueParams, TimelineEvent, Severity, Attachment } from '../types';

// Initial Mock Data
let MOCK_ISSUES: Issue[] = [
  {
    id: 'ISSUE-2024-001',
    title: '基坑周边防护围挡缺失',
    project: '南京路桥项目',
    location: '1号桥台',
    status: 'TO_FIX',
    responsibleUnit: '第一工程处',
    rectifier: '张三',
    inspector: '赵六',
    deadline: '2024-12-25',
    severity: 'HIGH',
    description: '巡检发现1号桥台基坑东侧围挡被风吹倒，存在坠落风险。',
    updatedAt: '2023-10-27 10:00',
    createdAt: '2023-10-27 09:30',
    attachments: [],
    timeline: [
      {
        id: 't1',
        time: '2023-10-27 09:30',
        action: '创建问题',
        user: 'admin',
        userName: '管理员',
        type: 'create',
      },
    ],
  },
  {
    id: 'ISSUE-2024-002',
    title: '钢筋绑扎间距不符合规范',
    project: '城南污水处理厂',
    location: '沉淀池A',
    status: 'TO_REVIEW',
    responsibleUnit: '基础建设三部',
    rectifier: '李四',
    inspector: '孙七',
    deadline: '2024-12-20',
    severity: 'MEDIUM',
    description: '抽检发现底板钢筋间距超出设计要求50mm。',
    updatedAt: '2023-10-27 14:00',
    createdAt: '2023-10-26 15:00',
    attachments: [
      { uid: '1', name: '整改现场.jpg', status: 'done', url: 'https://picsum.photos/200/200?random=1' }
    ],
    timeline: [
      { id: 't1', time: '2023-10-26 15:00', action: '创建问题', user: 'admin', userName: '管理员', type: 'create' },
      { id: 't2', time: '2023-10-27 14:00', action: '提交整改', user: 'li4', userName: '李四', type: 'submit', comment: '已重新调整绑扎，符合设计规范。' },
    ],
  },
];

// Helper to generate IDs
const generateId = () => `ISSUE-2024-${String(MOCK_ISSUES.length + 1).padStart(3, '0')}`;

export const api = {
  getIssues: async (): Promise<Issue[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...MOCK_ISSUES]), 500));
  },

  getIssueById: async (id: string): Promise<Issue | undefined> => {
    return new Promise((resolve) => setTimeout(() => resolve(MOCK_ISSUES.find(i => i.id === id)), 400));
  },

  createIssue: async (params: CreateIssueParams): Promise<Issue> => {
    const newIssue: Issue = {
      ...params,
      id: generateId(),
      status: 'TO_FIX',
      updatedAt: new Date().toLocaleString(),
      createdAt: new Date().toLocaleString(),
      attachments: [],
      timeline: [{
        id: Math.random().toString(36),
        time: new Date().toLocaleString(),
        action: '创建问题',
        user: 'current_user',
        userName: '当前用户',
        type: 'create',
      }],
    };
    MOCK_ISSUES = [newIssue, ...MOCK_ISSUES];
    return new IssueProxy(newIssue);
  },

  updateIssueStatus: async (
    id: string, 
    newStatus: IssueStatus, 
    action: string, 
    userName: string, 
    comment?: string,
    type: TimelineEvent['type'] = 'submit'
  ): Promise<Issue> => {
    const idx = MOCK_ISSUES.findIndex(i => i.id === id);
    if (idx === -1) throw new Error('Not found');

    const issue = MOCK_ISSUES[idx];
    const newEvent: TimelineEvent = {
      id: Math.random().toString(36),
      time: new Date().toLocaleString(),
      action,
      user: userName,
      userName,
      comment,
      type
    };

    const updatedIssue = {
      ...issue,
      status: newStatus,
      updatedAt: new Date().toLocaleString(),
      timeline: [...issue.timeline, newEvent]
    };

    MOCK_ISSUES[idx] = updatedIssue;
    return updatedIssue;
  }
};

// Simplified proxy to simulate data behavior
class IssueProxy implements Issue {
  constructor(data: Issue) { Object.assign(this, data); }
  id!: string; title!: string; project!: string; location!: string; status!: IssueStatus; 
  responsibleUnit!: string; rectifier!: string; inspector!: string; deadline!: string; 
  severity!: Severity; description!: string; updatedAt!: string; createdAt!: string; 
  timeline!: TimelineEvent[]; attachments!: Attachment[];
}

import { getSupabaseClient } from "./supabaseClient";

type ActionType = "SUBMIT_FIX" | "REVIEW_PASS" | "REVIEW_REJECT";

function nextStatus(action: ActionType) {
  if (action === "SUBMIT_FIX") return "TO_REVIEW";
  if (action === "REVIEW_PASS") return "CLOSED";
  if (action === "REVIEW_REJECT") return "TO_FIX";
  return null;
}

/**
 * Supabase 实验性状态流转：目前尚未接入页面。
 * 操作日志与状态更新是两次独立请求，并非数据库原子事务。
 * 正式使用前应通过数据库事务/RPC实现一致性及鉴权。
 */
export async function transitionIssue(params: {
  issueId: string;
  actionType: ActionType;
  comment?: string;
  actorName?: string;
}) {
  const { issueId, actionType, comment, actorName } = params;
  const supabase = getSupabaseClient();

  // 1) 写入动作
  const { data: action, error: e1 } = await supabase
    .from("issue_actions")
    .insert({
      issue_id: issueId,
      action_type: actionType,
      comment: comment || "",
      actor_name: actorName || "unknown",
    })
    .select("*")
    .single();

  if (e1) throw e1;

  // 2) 更新状态
  const ns = nextStatus(actionType);
  if (ns) {
    const { error: e2 } = await supabase
      .from("issues")
      .update({ status: ns })
      .eq("id", issueId);

    if (e2) throw e2;
  }

  return action;
}