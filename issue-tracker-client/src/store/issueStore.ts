import { create } from "zustand";
import {
  createIssueApi,
  deleteIssueApi,
  getIssueStatsApi,
  listIssuesApi,
  updateIssueApi,
  type ListIssueParams,
} from "../api/issuesApi";
import type { Issue, IssueStatus } from "../types/issue";

interface IssueState {
  issues: Issue[];
  stats: Record<IssueStatus, number>;
  loading: boolean;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  filters: ListIssueParams;

  setFilters: (filters: Partial<ListIssueParams>) => void;
  setPage: (page: number) => void;
  createIssue: (payload: {
    title: string;
    description: string;
    status?: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    severity?: 'MINOR' | 'MAJOR' | 'CRITICAL';
  }) => Promise<void>;
  updateIssue: (id: number, payload: {
    title?: string;
    description?: string;
    status?: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    severity?: 'MINOR' | 'MAJOR' | 'CRITICAL';
  }) => Promise<void>;
  updateIssueStatus: (id: number, status: IssueStatus) => Promise<void>;
  deleteIssue: (id: number) => Promise<void>;
  fetchIssues: () => Promise<void>;
  fetchStats: () => Promise<void>;
}

const defaultStats: Record<IssueStatus, number> = {
  OPEN: 0,
  IN_PROGRESS: 0,
  RESOLVED: 0,
  CLOSED: 0,
};

export const useIssueStore = create<IssueState>((set, get) => ({
  issues: [],
  stats: defaultStats,
  loading: false,
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  filters: {
    page: 1,
    limit: 10,
    search: "",
  },

  setFilters: (next) => {
    set((state) => ({
      filters: { ...state.filters, ...next },
    }));
  },

  setPage: (page) => {
    set((state) => ({
      filters: { ...state.filters, page },
    }));
  },

  createIssue: async (payload) => {
    await createIssueApi(payload);
    await get().fetchIssues();
    await get().fetchStats();
  },

  updateIssue: async (id, payload) => {
    await updateIssueApi(id, payload);
    await get().fetchIssues();
    await get().fetchStats();
  },

  updateIssueStatus: async (id, status) => {
    await updateIssueApi(id, { status });
    await get().fetchIssues();
    await get().fetchStats();
  },

  deleteIssue: async (id) => {
    await deleteIssueApi(id);
    await get().fetchIssues();
    await get().fetchStats();
  },

  fetchIssues: async () => {
    set({ loading: true });
    try {
      const { data } = await listIssuesApi(get().filters);
      set({
        issues: data.issues,
        page: data.pagination.page,
        limit: data.pagination.limit,
        total: data.pagination.total,
        totalPages: data.pagination.totalPages,
      });
    } finally {
      set({ loading: false });
    }
  },

  fetchStats: async () => {
    const { data } = await getIssueStatsApi();
    set({ stats: data.stats });
  },
}));
