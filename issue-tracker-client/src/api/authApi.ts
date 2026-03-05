import { api } from './client';
import type { AuthResponse, User } from '../types/auth';

export const registerApi = (payload: {
  name: string;
  email: string;
  password: string;
}) => api.post<AuthResponse>('/auth/register', payload);

export const loginApi = (payload: {
  email: string;
  password: string;
}) => api.post<AuthResponse>('/auth/login', payload);

export const meApi = () => api.get<{ user: User }>('/auth/me');