import { api } from './api';
import { AuthUser, MetadataChoices } from '../types';

export interface RegisterPayload {
  full_name: string;
  email: string;
  student_id?: string;
  faculty: string;
  department: string;
  academic_year: string;
  password: string;
  confirm_password: string;
  terms_accepted: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember_me?: boolean;
}

export const authService = {
  async ensureCsrf(): Promise<void> {
    await api.get('/auth/csrf/');
  },

  async register(payload: RegisterPayload): Promise<{ detail: string; user: AuthUser }> {
    await authService.ensureCsrf();
    const { data } = await api.post('/auth/register/', payload);
    return data;
  },

  async login(payload: LoginPayload): Promise<{ detail: string; user: AuthUser }> {
    await authService.ensureCsrf();
    const { data } = await api.post('/auth/login/', payload);
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout/');
  },

  async getMe(): Promise<AuthUser> {
    const { data } = await api.get<AuthUser>('/auth/me/');
    return data;
  },

  async changePassword(payload: {
    current_password: string;
    new_password: string;
    confirm_new_password: string;
  }): Promise<{ detail: string }> {
    const { data } = await api.post('/auth/change-password/', payload);
    return data;
  },

  async requestPasswordReset(email: string): Promise<{ detail: string }> {
    const { data } = await api.post('/auth/password-reset/', { email });
    return data;
  },

  async confirmPasswordReset(payload: {
    uid: string;
    token: string;
    new_password: string;
    confirm_new_password: string;
  }): Promise<{ detail: string }> {
    const { data } = await api.post('/auth/password-reset/confirm/', payload);
    return data;
  },

  async getMetadataChoices(): Promise<MetadataChoices> {
    const { data } = await api.get<MetadataChoices>('/metadata/choices/');
    return data;
  },
};
