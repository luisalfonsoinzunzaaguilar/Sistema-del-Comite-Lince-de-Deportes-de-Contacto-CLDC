import { getToken } from '@/features/auth/storage/secureStorage';
import { ApiError } from './ApiError';
import { httpRequest } from './httpClient';
import { unwrap } from './unwrap';

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

/** El AuthProvider registra aquí qué hacer cuando el token expira (401). */
export function setUnauthorizedHandler(fn: UnauthorizedHandler | null) {
  onUnauthorized = fn;
}

async function call<T>(path: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE', body?: unknown) {
  const token = await getToken();
  try {
    const raw = await httpRequest<unknown>(path, { method, body, token });
    return unwrap<T>(raw);
  } catch (e) {
    if (e instanceof ApiError && e.isUnauthorized && token) onUnauthorized?.();
    throw e;
  }
}

export const apiClient = {
  get: <T>(path: string) => call<T>(path, 'GET'),
  post: <T>(path: string, body?: unknown) => call<T>(path, 'POST', body),
  put: <T>(path: string, body?: unknown) => call<T>(path, 'PUT', body),
  delete: <T>(path: string) => call<T>(path, 'DELETE'),
};
