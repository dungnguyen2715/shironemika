export interface ApiErrorPayload {
  code?: string;
  message?: string | string[];
  requestId?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly requestId?: string;

  constructor(status: number, payload: ApiErrorPayload, fallback: string) {
    const message = Array.isArray(payload.message)
      ? payload.message.join('; ')
      : payload.message || payload.code || fallback;
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = payload.code;
    this.requestId = payload.requestId;
  }
}

export interface ApiEnvelope<T> {
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; pages: number };
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  authenticated?: boolean;
  retryAfterRefresh?: boolean;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');
const REQUEST_TIMEOUT_MS = 15_000;
let refreshRequest: Promise<boolean> | null = null;

function urlFor(path: string): string {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function makeController(): { controller: AbortController; clear: () => void } {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  return { controller, clear: () => window.clearTimeout(timer) };
}

async function parseError(response: Response): Promise<ApiError> {
  let payload: ApiErrorPayload = {};
  try {
    const body = await response.json() as { error?: ApiErrorPayload; message?: string | string[] };
    payload = body.error ?? { message: body.message };
  } catch {
    // Non-JSON proxy errors still preserve the HTTP status.
  }
  return new ApiError(response.status, payload, `Request failed (${response.status})`);
}

async function send<T>(path: string, options: RequestOptions, allowRefresh: boolean): Promise<T> {
  const { authenticated = false, retryAfterRefresh = true, headers: inputHeaders, body, ...rest } = options;
  const headers = new Headers(inputHeaders);
  headers.set('Accept', 'application/json');
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const { controller, clear } = makeController();
  let response: Response;
  try {
    response = await fetch(urlFor(path), {
      ...rest,
      headers,
      credentials: 'include',
      signal: controller.signal,
      ...(body === undefined ? {} : { body: isFormData || typeof body === 'string' ? body : JSON.stringify(body) }),
    });
  } catch (error) {
    const message = error instanceof DOMException && error.name === 'AbortError'
      ? 'The server took too long to respond.'
      : 'Could not connect to the server.';
    throw new ApiError(0, { code: 'NETWORK_ERROR', message }, message);
  } finally {
    clear();
  }

  if (response.status === 401 && authenticated && retryAfterRefresh && allowRefresh && !path.startsWith('/auth/')) {
    if (!refreshRequest) {
      refreshRequest = send('/auth/refresh', { method: 'POST' }, false)
        .then(() => true)
        .catch(() => false)
        .finally(() => { refreshRequest = null; });
    }
    if (await refreshRequest) return send<T>(path, options, false);
  }

  if (!response.ok) throw await parseError(response);
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

export function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return send<T>(path, options, true);
}

export function apiUrl(path: string): string {
  return urlFor(path);
}

export async function getAllPages<T>(path: string, params: Record<string, string> = {}, authenticated = false): Promise<T[]> {
  const pageSize = 100;
  const result: T[] = [];
  let page = 1;
  let pages = 1;
  do {
    const query = new URLSearchParams({ ...params, page: String(page), limit: String(pageSize) });
    const response = await apiRequest<PaginatedResponse<T>>(`${path}?${query}`, { authenticated });
    result.push(...response.data);
    pages = Math.max(1, response.meta?.pages ?? 1);
    page += 1;
  } while (page <= pages);
  return result;
}
