import { getStoredToken, invalidateStoredAuth } from '@/lib/auth-storage';
import { appEnv } from '@/lib/env';

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

export function getApiErrorDetails(payload: unknown) {
  if (typeof payload !== 'object' || payload === null) {
    return [] as string[];
  }

  const possibleErrors = (payload as { errors?: unknown }).errors;

  if (possibleErrors && typeof possibleErrors === 'object') {
    return Object.values(possibleErrors as Record<string, unknown>).flatMap(
      (value) => {
        if (Array.isArray(value)) {
          return value.filter(
            (item): item is string => typeof item === 'string'
          );
        }

        if (typeof value === 'string') {
          return [value];
        }

        return [] as string[];
      }
    );
  }

  const possibleMessage = (payload as { message?: unknown }).message;

  if (typeof possibleMessage === 'string' && possibleMessage.length > 0) {
    return [possibleMessage];
  }

  return [] as string[];
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    const details = getApiErrorDetails(error.payload);

    if (details.length > 0) {
      return details[0];
    }

    if (
      error.message &&
      error.message !== `Request failed with status ${error.status}`
    ) {
      return error.message;
    }

    return fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export type RequestAuth = 'none' | 'optional' | 'required';

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: BodyInit | object | null;
  auth?: RequestAuth;
};

function buildUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${appEnv.apiUrl}${normalizedPath}`;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const authMode = options.auth ?? 'optional';
  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');

  const token = getStoredToken();

  if (authMode !== 'none') {
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    if (authMode === 'required' && !token) {
      invalidateStoredAuth();
      throw new ApiError('Authentication required.', 401, null);
    }
  }

  const body = options.body;
  const isJsonBody =
    body !== undefined &&
    body !== null &&
    !(body instanceof FormData) &&
    !(body instanceof URLSearchParams) &&
    !(body instanceof Blob) &&
    !(body instanceof ArrayBuffer);

  if (isJsonBody && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
    body: isJsonBody ? JSON.stringify(body as object) : body,
  });

  const responseText = await response.text();
  const payload = responseText
    ? (() => {
        try {
          return JSON.parse(responseText) as unknown;
        } catch {
          return responseText;
        }
      })()
    : null;

  if (!response.ok) {
    const isCredentialEndpoint =
      path.includes('/auth/login') || path.includes('/auth/register');

    if (
      response.status === 401 &&
      !isCredentialEndpoint &&
      (authMode === 'required' || Boolean(token))
    ) {
      invalidateStoredAuth();
    }

    throw new ApiError(
      `Request failed with status ${response.status}`,
      response.status,
      payload
    );
  }

  return payload as T;
}

export function publicRequest<T>(
  path: string,
  options: Omit<RequestOptions, 'auth'> = {}
) {
  return request<T>(path, { ...options, auth: 'none' });
}
