import { API_ENDPOINTS } from './endpoints';
import type { AuthTokens } from '../types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

const ACCESS_TOKEN_KEY = 'webhook_admin_access_token';
const REFRESH_TOKEN_KEY = 'webhook_admin_refresh_token';

export function getAccessToken(): string {
  return localStorage.getItem(ACCESS_TOKEN_KEY) || '';
}

export function getRefreshToken(): string {
  return localStorage.getItem(REFRESH_TOKEN_KEY) || '';
}

export function setSessionTokens(tokens: Partial<AuthTokens> | null): void {
  if (!tokens) {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    return;
  }
  if (tokens.accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  }
  if (tokens.refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}

export function generateIdempotencyKey(prefix = 'idem'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

interface RequestConfig extends RequestInit {
  auth?: boolean;
  retryOnUnauthorized?: boolean;
}

export interface ApiResponsePayload<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  replayed: boolean;
  [key: string]: unknown;
}

async function refreshSessionToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.auth.refresh}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    if (!res.ok) {
      setSessionTokens(null);
      return false;
    }

    const data = await res.json();
    if (data.accessToken && data.refreshToken) {
      setSessionTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken
      });
      return true;
    }

    setSessionTokens(null);
    return false;
  } catch {
    setSessionTokens(null);
    return false;
  }
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  config: RequestConfig = {}
): Promise<ApiResponsePayload<T>> {
  const { auth = true, retryOnUnauthorized = true, headers: customHeaders, ...rest } = config;
  const headers: Record<string, string> = {
    ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
    ...((customHeaders as Record<string, string>) || {})
  };

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers
  });

  if (response.status === 401 && auth && retryOnUnauthorized) {
    const refreshed = await refreshSessionToken();
    if (refreshed) {
      headers.Authorization = `Bearer ${getAccessToken()}`;
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...rest,
        headers
      });
    }
  }

  const parsed = await response.json().catch(() => ({}));
  const replayed = response.headers.get('X-Idempotent-Replay') === 'true';

  if (!response.ok) {
    throw new Error(parsed.message || `Request failed (${response.status})`);
  }

  return {
    ...parsed,
    success: Boolean(parsed.success ?? true),
    replayed
  } as ApiResponsePayload<T>;
}