import { useCallback, useMemo, useState, type ReactNode } from 'react';

import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import {
  clearStoredAuth,
  getStoredUser,
  setStoredAuth,
  setStoredUser,
} from '@/lib/auth-storage';
import { authApi } from '@/services/auth-api';
import type { AuthUser } from '@/services/auth-api';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState(() => getStoredUser());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const login = useCallback<AuthContextValue['login']>(async (input) => {
    setIsSubmitting(true);

    try {
      const { user: nextUser, token } = await authApi.login(input);
      setStoredAuth(token, nextUser);
      setUser(nextUser);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback<AuthContextValue['register']>(async (input) => {
    setIsSubmitting(true);

    try {
      const { user: nextUser, token } = await authApi.register(input);
      setStoredAuth(token, nextUser);
      setUser(nextUser);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback<AuthContextValue['logout']>(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session even if the token is already invalid.
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  }, []);

  const updateSessionUser = useCallback((nextUser: AuthUser) => {
    setStoredUser(nextUser);
    setUser(nextUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isSubmitting,
      login,
      register,
      logout,
      setUser: updateSessionUser,
    }),
    [user, isSubmitting, login, register, logout, updateSessionUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
