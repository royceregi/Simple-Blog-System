import type { UserRole } from '@/lib/roles';
import { request } from '@/services/http';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole | string;
  is_restricted?: boolean;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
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
};
