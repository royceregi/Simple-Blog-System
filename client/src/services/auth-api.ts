import type { UserRole } from '@/lib/roles';
import { request } from '@/services/http';

export interface AuthUser {
  id: number;
  name: string;
  username?: string | null;
  email: string;
  role: UserRole | string;
  avatar_url?: string | null;
  is_restricted?: boolean;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface LoginInput {
  email?: string;
  login?: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  username?: string;
  email: string;
  password: string;
  password_confirmation?: string;
  avatar_url?: string | null;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
}

export const authApi = {
  login(input: LoginInput) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: input,
      auth: 'none',
    });
  },

  register(input: RegisterInput) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: input,
      auth: 'none',
    });
  },

  logout() {
    return request<{ message: string }>('/auth/logout', {
      method: 'POST',
      auth: 'required',
    });
  },

  forgotPassword(input: ForgotPasswordInput) {
    return request<{ message: string; reset_token?: string | null }>(
      '/auth/forgot-password',
      {
        method: 'POST',
        body: input,
        auth: 'none',
      }
    );
  },

  resetPassword(input: ResetPasswordInput) {
    return request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: input,
      auth: 'none',
    });
  },
};
