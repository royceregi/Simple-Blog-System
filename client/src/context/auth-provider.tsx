import { useQueryClient } from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import {
  SESSION_EXPIRED_EVENT,
  clearStoredAuth,
  getStoredSession,
  setStoredAuth,
  setStoredUser,
} from '@/lib/auth-storage';
import { authApi } from '@/services/auth-api';
import type { AuthUser } from '@/services/auth-api';

interface AuthProviderProps {
  children: ReactNode;
}

function readInitialUser() {
  const session = getStoredSession();

  if (!session) {
    clearStoredAuth();
    return null;
  }

  return session.user;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(() => readInitialUser());
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleSessionExpired = () => {
      queryClient.clear();
      setUser(null);
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    };
  }, [queryClient]);

  const login = useCallback<AuthContextValue['login']>(
    async (input) => {
      setIsSubmitting(true);

      try {
        const { user: nextUser, token } = await authApi.login(input);
        queryClient.clear();
        setStoredAuth(token, nextUser);
        setUser(nextUser);
      } finally {
        setIsSubmitting(false);
      }
    },
    [queryClient]
  );

  const register = useCallback<AuthContextValue['register']>(
    async (input) => {
      setIsSubmitting(true);

      try {
        const { user: nextUser, token } = await authApi.register(input);
        queryClient.clear();
        setStoredAuth(token, nextUser);
        setUser(nextUser);
      } finally {
        setIsSubmitting(false);
      }
    },
    [queryClient]
  );

  const logout = useCallback<AuthContextValue['logout']>(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session even if the token is already invalid.
    } finally {
      clearStoredAuth();
      queryClient.clear();
      setUser(null);
    }
  }, [queryClient]);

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
