import { API_ENDPOINTS } from './endpoints';
import {
  apiRequest,
  getAccessToken,
  getRefreshToken,
  setSessionTokens
} from './http';
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types';

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  const res = await apiRequest<never>(API_ENDPOINTS.auth.register, {
    method: 'POST',
    auth: false,
    body: JSON.stringify(payload)
  });

  const authRes = res as unknown as AuthResponse;
  if (authRes.accessToken && authRes.refreshToken) {
    setSessionTokens({
      accessToken: authRes.accessToken,
      refreshToken: authRes.refreshToken
    });
  }
  return authRes;
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const res = await apiRequest<never>(API_ENDPOINTS.auth.login, {
    method: 'POST',
    auth: false,
    body: JSON.stringify(payload)
  });

  const authRes = res as unknown as AuthResponse;
  if (authRes.accessToken && authRes.refreshToken) {
    setSessionTokens({
      accessToken: authRes.accessToken,
      refreshToken: authRes.refreshToken
    });
  }
  return authRes;
}

export async function getCurrentUser(): Promise<User | null> {
  if (!getAccessToken() && !getRefreshToken()) {
    return null;
  }
  try {
    const res = await apiRequest<never>(API_ENDPOINTS.auth.me, {
      method: 'GET',
      auth: true
    });
    return (res.user as User) || null;
  } catch {
    setSessionTokens(null);
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  const refreshToken = getRefreshToken();
  try {
    if (refreshToken) {
      await apiRequest(API_ENDPOINTS.auth.logout, {
        method: 'POST',
        auth: false,
        retryOnUnauthorized: false,
        body: JSON.stringify({ refreshToken })
      });
    }
  } finally {
    setSessionTokens(null);
  }
}