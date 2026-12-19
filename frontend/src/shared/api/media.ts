import { apiRequest, apiUrl, type ApiEnvelope } from './client';

type ImageUploadTarget = 'products' | 'events';

interface R2ImageUploadTicket {
  uploadUrl: string;
  uploadToken: string;
  url: string;
  expiresAt: string;
}

interface R2UploadResponse {
  success?: boolean;
  error?: { code?: string; message?: string };
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/avif', 'image/jpeg', 'image/png', 'image/webp']);

export async function uploadImage(file: File, target: ImageUploadTarget): Promise<{ url: string }> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Choose an AVIF, JPEG, PNG, or WebP image.');
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('Image must be 10 MB or smaller.');
  }

  const { data: ticket } = await apiRequest<ApiEnvelope<R2ImageUploadTicket>>(
    '/admin/media/upload-url',
    { method: 'POST', body: { target }, authenticated: true },
  );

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

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 60_000);
  let response: Response;
  try {
    response = await fetch(uploadUrl.toString(), {
      method: 'POST',
      body: form,
      credentials: 'omit',
      headers: { Authorization: `Bearer ${ticket.uploadToken}` },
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
