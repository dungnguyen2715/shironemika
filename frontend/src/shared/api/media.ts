import { apiRequest, type ApiEnvelope } from './client';

type ImageUploadTarget = 'products' | 'events';

interface CloudflareImageUploadTicket {
  imageId: string;
  uploadUrl: string;
  url: string;
}

interface CloudflareUploadResponse {
  success?: boolean;
  errors?: Array<{ message?: string }>;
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

  const { data: ticket } = await apiRequest<ApiEnvelope<CloudflareImageUploadTicket>>(
    '/admin/media/upload-url',
    { method: 'POST', body: { target }, authenticated: true },
  );

  const uploadUrl = new URL(ticket.uploadUrl);
  const deliveryUrl = new URL(ticket.url);
  if (
    uploadUrl.protocol !== 'https:'
    || uploadUrl.hostname !== 'upload.imagedelivery.net'
    || deliveryUrl.protocol !== 'https:'
    || deliveryUrl.hostname !== 'imagedelivery.net'
    || !deliveryUrl.pathname.includes(`/${ticket.imageId}/`)
  ) {
    throw new Error('Cloudflare returned an invalid image upload URL.');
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
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Image upload timed out. Please try again.');
    }
    throw new Error('Could not connect to Cloudflare Images. Please try again.');
  } finally {
    window.clearTimeout(timeout);
  }

  let result: CloudflareUploadResponse;
  try {
    result = await response.json() as CloudflareUploadResponse;
  } catch {
    throw new Error('Cloudflare Images returned an unreadable response.');
  }
  if (!response.ok || result.success === false) {
    const message = result.errors?.map((error) => error.message).filter(Boolean).join(' ');
    throw new Error(message || 'Cloudflare Images could not upload this image.');
  }

  return { url: deliveryUrl.toString() };
}
