
import React from 'react';
import { Tag } from 'antd';
import { IssueStatus, Severity, UserRole } from './types';

export const STATUS_MAP: Record<IssueStatus, { label: string; color: string }> = {
  TO_FIX: { label: '待整改', color: 'orange' },
  TO_REVIEW: { label: '待复验', color: 'blue' },
  CLOSED: { label: '已关闭', color: 'green' },
};

export const SEVERITY_MAP: Record<Severity, { label: string; color: string }> = {
  LOW: { label: '一般', color: 'default' },
  MEDIUM: { label: '中等', color: 'warning' },
  HIGH: { label: '严重', color: 'error' },
  CRITICAL: { label: '极度严重', color: 'volcano' },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  PM: '项目经理 (PM)',
  INSPECTOR: '复验人/质量员 (INSPECTOR)',
  WORKER: '整改人/班组长 (WORKER)',
};

export const PROJECTS = ['南京路桥项目', '世纪大道路段施工', '城南污水处理厂'];
export const UNITS = ['第一工程处', '基础建设三部', '顺通劳务队'];
export const RECTIFIERS = ['张三', '李四', '王五'];
export const INSPECTORS = ['赵六', '孙七'];
