
export type IssueStatus = 'TO_FIX' | 'TO_REVIEW' | 'CLOSED';
export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type UserRole = 'PM' | 'INSPECTOR' | 'WORKER';

export interface TimelineEvent {
  id: string;
  time: string;
  action: string;
  user: string;
  userName: string;
  comment?: string;
  type: 'create' | 'assign' | 'submit' | 'approve' | 'reject' | 'close';
}

export interface Attachment {
  uid: string;
  name: string;
  status: 'done' | 'uploading' | 'error';
  url: string;
}

export interface Issue {
  id: string;
  title: string;
  project: string;
  location: string;
  status: IssueStatus;
  responsibleUnit: string;
  rectifier: string;
  inspector: string;
  deadline: string;
  severity: Severity;
  description: string;
  updatedAt: string;
  createdAt: string;
  timeline: TimelineEvent[];
  attachments: Attachment[];
}

export interface CreateIssueParams {
  title: string;
  project: string;
  location: string;
  responsibleUnit: string;
  rectifier: string;
  inspector: string;
  deadline: string;
  severity: Severity;
  description: string;
}
