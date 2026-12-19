/// <reference types="@cloudflare/workers-types" />

import { DurableObject } from 'cloudflare:workers';
import { handleAsNodeRequest } from 'cloudflare:node';
import type { INestApplication } from '@nestjs/common';
import { createNestApplication } from '../dist/src/create-app.js';
import { NotificationsService } from '../dist/src/modules/notifications/notifications.service.js';
import { OrdersService } from '../dist/src/modules/orders/orders.service.js';
import { YouTubeSchedulerService } from '../dist/src/modules/stream/youtube-scheduler.service.js';

const API_OBJECT_NAME = 'api-production';
const API_PORT = 3001;
// Node HTTP servers registered with listen() can outlive a Durable Object
// instance while its Worker isolate remains alive. Keep one Nest server per
// isolate so a rehydrated object does not try to bind API_PORT a second time.
let applicationPromise: Promise<INestApplication> | undefined;
const UPLOAD_PATH = '/api/v1/media/r2-upload';
const IMAGE_PATH = '/api/v1/media/r2-images/';
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_MULTIPART_OVERHEAD = 64 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/avif', 'image/jpeg', 'image/png', 'image/webp']);

type MediaEnv = Omit<Env, 'PRODUCT_IMAGES'> & {
  PRODUCT_IMAGES?: R2Bucket;
  R2_UPLOAD_SIGNING_SECRET?: string;
};

interface R2ImageUploadTicket {
  key: string;
  expiresAt: number;
}

export class ApiApplication extends DurableObject<Env> {
  async fetch(request: Request): Promise<Response> {
    const app = await this.getApplication();
    const response = await handleAsNodeRequest(API_PORT, request);

    if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/api/v1/orders/checkout')) {
      this.ctx.waitUntil(this.scheduleNextOrderExpiry(app.get(OrdersService)).catch((error) => {
        console.error('Could not schedule order expiration alarm.', error);
      }));
    }

    return response;
  }

  async alarm(): Promise<void> {
    const app = await this.getApplication();
    const orders = app.get(OrdersService);
    await orders.expireUnpaidOrders();
    await this.scheduleNextOrderExpiry(orders);
  }

  async runScheduledTasks(): Promise<void> {
    const app = await this.getApplication();
    await Promise.all([
      app.get(NotificationsService).flushPending(),
      app.get(YouTubeSchedulerService).runDueTasks(),
    ]);
  }

  private getApplication(): Promise<INestApplication> {
    if (!applicationPromise) {
      applicationPromise = this.startApplication().catch((error) => {
        applicationPromise = undefined;
        throw error;
      });
    }
    return applicationPromise;
  }

  private async startApplication(): Promise<INestApplication> {
    const app = await createNestApplication();
    await app.listen(API_PORT);

    const orders = app.get(OrdersService);
    await orders.expireUnpaidOrders();
    await this.scheduleNextOrderExpiry(orders);
    return app;
  }

  private async scheduleNextOrderExpiry(orders: OrdersService): Promise<void> {
    const nextExpiry = await orders.getNextPendingOrderExpiry();
    if (!nextExpiry) {
      await this.ctx.storage.deleteAlarm();
      return;
    }

    const requestedTime = nextExpiry.getTime();
    const alarmTime = requestedTime > Date.now() ? requestedTime : Date.now() + 30_000;
    await this.ctx.storage.setAlarm(alarmTime);
  }
}

function getApi(env: Env): DurableObjectStub<ApiApplication> {
  const id = env.API_APPLICATION.idFromName(API_OBJECT_NAME);
  return env.API_APPLICATION.get(id);
}

export default {
  async fetch(request: Request, env: MediaEnv): Promise<Response> {
    const mediaResponse = await handleR2MediaRequest(request, env);
    if (mediaResponse) return mediaResponse;
    return getApi(env).fetch(request);
  },

  scheduled(_controller: ScheduledController, env: MediaEnv, context: ExecutionContext): void {
    context.waitUntil(getApi(env).runScheduledTasks());
  },
};

async function handleR2MediaRequest(request: Request, env: MediaEnv): Promise<Response | undefined> {
  const url = new URL(request.url);
  if (url.pathname === UPLOAD_PATH) return handleUploadRequest(request, env);
  if (url.pathname.startsWith(IMAGE_PATH)) return handleImageRequest(request, env, url.pathname.slice(IMAGE_PATH.length));
  return undefined;
}

async function handleUploadRequest(request: Request, env: MediaEnv): Promise<Response> {
  const origin = request.headers.get('Origin');
  const corsHeaders = getUploadCorsHeaders(origin, env);
  if (!origin || !isAllowedOrigin(origin, env)) {
    return jsonResponse({ success: false, error: { code: 'ORIGIN_NOT_ALLOWED', message: 'This upload origin is not allowed.' } }, 403);
  }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== 'POST') {
    corsHeaders.set('Allow', 'POST, OPTIONS');
    return jsonResponse({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST to upload an image.' } }, 405, corsHeaders);
  }
  const bucket = env.PRODUCT_IMAGES;
  const signingSecret = env.R2_UPLOAD_SIGNING_SECRET;
  if (!signingSecret || !bucket) {
    return jsonResponse({ success: false, error: { code: 'IMAGE_STORAGE_NOT_CONFIGURED', message: 'Image storage is not configured.' } }, 503, corsHeaders);
  }

  const ticket = await verifyUploadTicket(request.headers.get('Authorization'), signingSecret);
  if (!ticket || ticket.expiresAt <= Date.now() || ticket.expiresAt > Date.now() + 6 * 60_000 || !isValidImageKey(ticket.key)) {
    return jsonResponse({ success: false, error: { code: 'UPLOAD_TICKET_INVALID', message: 'This upload link expired. Please select the image again.' } }, 401, corsHeaders);
  }

  const contentLength = Number(request.headers.get('Content-Length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_SIZE + MAX_MULTIPART_OVERHEAD) {
    return jsonResponse({ success: false, error: { code: 'IMAGE_TOO_LARGE', message: 'Image must be 10 MB or smaller.' } }, 413, corsHeaders);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonResponse({ success: false, error: { code: 'INVALID_UPLOAD', message: 'The uploaded form could not be read.' } }, 400, corsHeaders);
  }
  const files = form.getAll('file');
  const uploadedFile = files[0];
  if (files.length !== 1 || !(uploadedFile instanceof File) || [...form.keys()].some((name) => name !== 'file')) {
    return jsonResponse({ success: false, error: { code: 'INVALID_UPLOAD', message: 'Upload exactly one image file.' } }, 400, corsHeaders);
  }
  const file = uploadedFile;
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return jsonResponse({ success: false, error: { code: 'IMAGE_TYPE_NOT_SUPPORTED', message: 'Choose an AVIF, JPEG, PNG, or WebP image.' } }, 415, corsHeaders);
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE) {
    return jsonResponse({ success: false, error: { code: 'IMAGE_TOO_LARGE', message: 'Image must be 10 MB or smaller.' } }, 413, corsHeaders);
  }

  try {
    const saved = await bucket.put(ticket.key, file.stream(), {
      httpMetadata: {
        contentType: file.type.toLowerCase(),
        cacheControl: 'public, max-age=31536000, immutable',
      },
      onlyIf: { etagDoesNotMatch: '*' },
    });
    if (!saved) {
      return jsonResponse({ success: false, error: { code: 'UPLOAD_TICKET_USED', message: 'This upload link was already used. Please select the image again.' } }, 409, corsHeaders);
    }
  } catch {
    return jsonResponse({ success: false, error: { code: 'IMAGE_UPLOAD_FAILED', message: 'The image could not be saved. Please try again.' } }, 502, corsHeaders);
  }

  return jsonResponse({ success: true }, 201, corsHeaders);
}

async function handleImageRequest(request: Request, env: MediaEnv, key: string): Promise<Response> {
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  if (!isValidImageKey(key)) return new Response('Not found', { status: 404 });
  const bucket = env.PRODUCT_IMAGES;
  if (!bucket) return new Response('Image storage is not configured', { status: 503 });

  let image: R2ObjectBody | null;
  try {
    image = await bucket.get(key);
  } catch {
    return new Response('Image storage is unavailable', { status: 503 });
  }
  if (!image) return new Response('Not found', { status: 404 });

  const headers = new Headers();
  image.writeHttpMetadata(headers);
  headers.set('Content-Type', image.httpMetadata?.contentType ?? 'application/octet-stream');
  headers.set('Cache-Control', image.httpMetadata?.cacheControl ?? 'public, max-age=3600');
  headers.set('ETag', image.httpEtag);
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Content-Security-Policy', "default-src 'none'; sandbox");
  return new Response(request.method === 'HEAD' ? null : image.body, { status: 200, headers });
}

async function verifyUploadTicket(authorization: string | null, secret: string): Promise<R2ImageUploadTicket | null> {
  if (!authorization?.startsWith('Bearer ')) return null;
  const token = authorization.slice('Bearer '.length);
  if (token.length > 2048) return null;
  const [payload, encodedSignature, ...extra] = token.split('.');
  if (!payload || !encodedSignature || extra.length) return null;

  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      decodeBase64Url(encodedSignature),
      new TextEncoder().encode(payload),
    );
    if (!valid) return null;

    const ticket = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload))) as Partial<R2ImageUploadTicket>;
    if (typeof ticket.key !== 'string' || typeof ticket.expiresAt !== 'number') return null;
    return { key: ticket.key, expiresAt: ticket.expiresAt };
  } catch {
    return null;
  }
}

function decodeBase64Url(value: string): ArrayBuffer {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

function isValidImageKey(key: string): boolean {
  return /^(products|events)\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key);
}

function isAllowedOrigin(origin: string, env: MediaEnv): boolean {
  return (env.FRONTEND_ORIGINS ?? '').split(',').map((value) => value.trim()).filter(Boolean).includes(origin);
}

function getUploadCorsHeaders(origin: string | null, env: MediaEnv): Headers {
  const headers = new Headers({ Vary: 'Origin' });
  if (origin && isAllowedOrigin(origin, env)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    headers.set('Access-Control-Max-Age', '600');
  }
  return headers;
}

function jsonResponse(body: unknown, status: number, headers = new Headers()): Response {
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(body), { status, headers });
}
