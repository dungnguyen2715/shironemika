import { apiRequest, apiUrl, type ApiEnvelope } from './client';

type ImageUploadTarget = 'products' | 'events';

interface R2ImageUploadTicket {
  provider: 'r2';
  uploadUrl: string;
  uploadToken: string;
  url: string;
  expiresAt: string;
}

interface CloudinaryImageUploadTicket {
  provider: 'cloudinary';
  cloudName: string;
  apiKey: string;
  uploadUrl: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
}

interface R2UploadResponse {
  success?: boolean;
  error?: { code?: string; message?: string };
}

interface CloudinaryUploadResponse {
  secure_url?: string;
  error?: { message?: string };
}

type ImageUploadTicket = R2ImageUploadTicket | CloudinaryImageUploadTicket;

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/avif', 'image/jpeg', 'image/png', 'image/webp']);

export async function uploadImage(file: File, target: ImageUploadTarget): Promise<{ url: string }> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Choose an AVIF, JPEG, PNG, or WebP image.');
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('Image must be 10 MB or smaller.');
  }

  const { data: ticket } = await apiRequest<ApiEnvelope<ImageUploadTicket>>(
    '/admin/media/upload-url',
    { method: 'POST', body: { target }, authenticated: true },
  );

  if (ticket.provider === 'cloudinary') return uploadToCloudinary(file, ticket);
  return uploadToR2(file, ticket);
}

async function uploadToCloudinary(file: File, ticket: CloudinaryImageUploadTicket): Promise<{ url: string }> {
  const uploadUrl = new URL(ticket.uploadUrl);
  if (
    uploadUrl.protocol !== 'https:'
    || uploadUrl.hostname !== 'api.cloudinary.com'
    || uploadUrl.pathname !== `/v1_1/${ticket.cloudName}/image/upload`
  ) {
    throw new Error('The API returned an invalid Cloudinary upload URL.');
  }

  const form = new FormData();
  form.set('file', file, file.name);
  form.set('api_key', ticket.apiKey);
  form.set('timestamp', String(ticket.timestamp));
  form.set('signature', ticket.signature);
  form.set('folder', ticket.folder);
  form.set('public_id', ticket.publicId);

  const response = await postImage(uploadUrl.toString(), form);
  let result: CloudinaryUploadResponse;
  try {
    result = await response.json() as CloudinaryUploadResponse;
  } catch {
    throw new Error('Cloudinary returned an unreadable response.');
  }
  if (!response.ok || !result.secure_url) {
    throw new Error(result.error?.message || 'Cloudinary could not upload the image. Please try again.');
  }

  let deliveryUrl: URL;
  try {
    deliveryUrl = new URL(result.secure_url);
  } catch {
    throw new Error('Cloudinary returned an invalid image URL.');
  }
  if (
    deliveryUrl.protocol !== 'https:'
    || deliveryUrl.hostname !== 'res.cloudinary.com'
    || !deliveryUrl.pathname.startsWith(`/${ticket.cloudName}/image/upload/`)
  ) {
    throw new Error('Cloudinary returned an unexpected image URL.');
  }
  return { url: deliveryUrl.toString() };
}

async function uploadToR2(file: File, ticket: R2ImageUploadTicket): Promise<{ url: string }> {

  const uploadUrl = new URL(ticket.uploadUrl, window.location.origin);
  const deliveryUrl = new URL(ticket.url, window.location.origin);
  const apiOrigin = new URL(apiUrl('/admin/media/upload-url'), window.location.origin).origin;
  const isLocalHttp = (url: URL) => url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname);
  if (
    uploadUrl.origin !== apiOrigin
    || deliveryUrl.origin !== apiOrigin
    || (uploadUrl.protocol !== 'https:' && !isLocalHttp(uploadUrl))
    || (deliveryUrl.protocol !== 'https:' && !isLocalHttp(deliveryUrl))
  ) {
    throw new Error('The API returned an invalid image upload URL.');
  }

  const form = new FormData();
  form.set('file', file, file.name);

  const response = await postImage(uploadUrl.toString(), form, { Authorization: `Bearer ${ticket.uploadToken}` });

  let result: R2UploadResponse;
  try {
    result = await response.json() as R2UploadResponse;
  } catch {
    throw new Error('Image storage returned an unreadable response.');
  }
  if (!response.ok || result.success !== true) {
    throw new Error(result.error?.message || 'The image could not be uploaded. Please try again.');
  }

  return { url: deliveryUrl.toString() };
}

async function postImage(url: string, body: FormData, headers?: HeadersInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 60_000);
  try {
    return await fetch(url, {
      method: 'POST',
      body,
      credentials: 'omit',
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Image upload timed out. Please try again.');
    }
    throw new Error('Could not connect to image storage. Please try again.');
  } finally {
    window.clearTimeout(timeout);
  }
}
