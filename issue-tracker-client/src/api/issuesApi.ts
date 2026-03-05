import { api } from './client';
import type { Issue, IssueListResponse, IssuePriority, IssueSeverity, IssueStatus } from '../types/issue';

export interface ListIssueParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  severity?: IssueSeverity;
}

export interface CreateIssuePayload {
  title: string;
  description: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  severity?: IssueSeverity;
  assignedToId?: number;
}

export type UpdateIssuePayload = Partial<CreateIssuePayload>;

export const listIssuesApi = (params: ListIssueParams) =>
  api.get<IssueListResponse>('/issues', { params });

export const createIssueApi = (payload: CreateIssuePayload) =>
  api.post<{ message: string; issue: Issue }>('/issues', payload);

export const getIssueByIdApi = (id: number) =>
  api.get<{ issue: Issue }>(`/issues/${id}`);

export const updateIssueApi = (id: number, payload: UpdateIssuePayload) =>
  api.put<{ message: string; issue: Issue }>(`/issues/${id}`, payload);

export const deleteIssueApi = (id: number) =>
  api.delete<{ message: string }>(`/issues/${id}`);

export const getIssueStatsApi = () =>
  api.get<{ stats: Record<IssueStatus, number> }>('/issues/stats');