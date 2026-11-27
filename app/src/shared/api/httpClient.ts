import { API_URL, REQUEST_TIMEOUT_MS } from '@/shared/constants/config';
import { ApiError } from './ApiError';
import type { ProblemDetails } from '@/shared/types/api';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  method?: Method;
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

/** Capa mínima sobre fetch: URL base, JSON, timeout y errores tipados. */
export async function httpRequest<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal } = opts;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  signal?.addEventListener('abort', () => controller.abort());

  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await res.text();
    const data = text ? safeJson(text) : undefined;

    if (!res.ok) {
      throw new ApiError(messageFrom(res.status, data), res.status, data);
    }
    return data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if ((e as Error).name === 'AbortError') {
      throw new ApiError('La solicitud tardó demasiado. Revisa tu conexión.', 0);
    }
    throw new ApiError(
      __DEV__ ? `No se pudo conectar con el servidor (${API_URL}). ¿La API corre en 0.0.0.0 y el firewall permite el puerto?` : 'No se pudo conectar con el servidor.',
      0,
    );
  } finally {
    clearTimeout(timer);
  }
}

/** Arma el mensaje a partir de lo que devuelve tu API ({ mensaje }, ProblemDetails o validación). */
function messageFrom(status: number, data: unknown): string {
  if (data && typeof data === 'object') {
    const p = data as ProblemDetails;
    if (p.mensaje) return p.mensaje;
    const firstValidation = p.errors ? Object.values(p.errors).flat()[0] : undefined;
    if (firstValidation) return firstValidation;
    if (p.detail) return p.detail;
    if (p.title) return p.title;
  }
  if (status === 401) return 'Tu sesión expiró. Inicia sesión de nuevo.';
  if (status === 403) return 'No tienes permiso para ver esta información.';
  if (status === 404) return 'No se encontró la información solicitada.';
  if (status >= 500) return 'El servidor tuvo un problema. Intenta más tarde.';
  return `Error ${status}`;
}

function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
