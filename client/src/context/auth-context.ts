import { createContext } from 'react';

import type { AuthUser, LoginInput, RegisterInput } from '@/services/auth-api';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
