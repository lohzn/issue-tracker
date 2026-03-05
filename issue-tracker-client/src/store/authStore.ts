import { create } from 'zustand';
import { loginApi, meApi, registerApi } from '../api/authApi';
import type { User } from '../types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  setToken: (token: string | null) => void;
  register: (payload: { name: string; email: string; password: string }) => Promise<void>;
  login: (payload: { email: string; password: string }) => Promise<void>;
  fetchMe: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  isAuthenticated: !!localStorage.getItem('token'),

  setToken: (token) => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
    set({ token, isAuthenticated: !!token });
  },

  register: async (payload) => {
    set({ loading: true });
    try {
      const { data } = await registerApi(payload);
      get().setToken(data.token);
      set({ user: data.user, isAuthenticated: true });
    } finally {
      set({ loading: false });
    }
  },

  login: async (payload) => {
    set({ loading: true });
    try {
      const { data } = await loginApi(payload);
      get().setToken(data.token);
      set({ user: data.user, isAuthenticated: true });
    } finally {
      set({ loading: false });
    }
  },

  fetchMe: async () => {
    if (!get().token) return;
    try {
      const { data } = await meApi();
      set({ user: data.user, isAuthenticated: true });
    } catch {
      get().logout();
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));