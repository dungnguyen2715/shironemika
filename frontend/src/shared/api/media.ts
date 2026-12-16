import { apiRequest, type ApiEnvelope } from './client';

type ImageUploadTarget = 'products' | 'events';

interface CloudinaryUploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  publicId: string;
  allowedFormats: string;
  overwrite: boolean;
  signature: string;
}

interface CloudinaryUploadResponse {
  secure_url?: string;
  error?: { message?: string };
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

  const { data: ticket } = await apiRequest<ApiEnvelope<CloudinaryUploadSignature>>(
    '/admin/media/upload-signature',
    { method: 'POST', body: { target }, authenticated: true },
  );
  const form = new FormData();
  form.set('file', file);
  form.set('api_key', ticket.apiKey);
  form.set('timestamp', String(ticket.timestamp));
  form.set('folder', ticket.folder);
  form.set('public_id', ticket.publicId);
  form.set('allowed_formats', ticket.allowedFormats);
  form.set('overwrite', String(ticket.overwrite));
  form.set('signature', ticket.signature);

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 60_000);
  let response: Response;
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(ticket.cloudName)}/image/upload`, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Image upload timed out. Please try again.');
    }
    throw new Error('Could not connect to Cloudinary. Please try again.');
  } finally {
    window.clearTimeout(timeout);
  }

  let result: CloudinaryUploadResponse;
  try {
    result = await response.json() as CloudinaryUploadResponse;
  } catch {
    throw new Error('Cloudinary returned an unreadable response.');
  }
  if (!response.ok || !result.secure_url) {
    throw new Error(result.error?.message || 'Cloudinary could not upload this image.');
  }

  const uploadedUrl = new URL(result.secure_url);
  if (uploadedUrl.protocol !== 'https:' || uploadedUrl.hostname !== 'res.cloudinary.com') {
    throw new Error('Cloudinary returned an invalid image URL.');
  }
  return { url: uploadedUrl.toString() };
}
