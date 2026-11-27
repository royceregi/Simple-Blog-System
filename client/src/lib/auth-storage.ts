import type { AuthUser } from '@/services/auth-api';

const TOKEN_KEY = 'sbs_auth_token';
const USER_KEY = 'sbs_auth_user';

export const SESSION_EXPIRED_EVENT = 'sbs:session-expired';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/** Valid session requires both a token and a user payload. */
export function getStoredSession(): { token: string; user: AuthUser } | null {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token || !user) {
    return null;
  }

  return { token, user };
}

export function setStoredAuth(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function setStoredUser(user: AuthUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/** Clear local auth and notify the app (e.g. after API 401). */
export function invalidateStoredAuth() {
  clearStoredAuth();
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}
