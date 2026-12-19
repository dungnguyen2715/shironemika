import { createHash, createHmac, randomUUID } from 'node:crypto';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateImageUploadUrlDto } from './media.dto';

interface R2ImageUploadTicket {
  key: string;
  expiresAt: number;
}

export interface R2ImageUploadCredentials {
  provider: 'r2';
  uploadUrl: string;
  uploadToken: string;
  url: string;
  expiresAt: string;
}

export interface CloudinaryImageUploadTicket {
  provider: 'cloudinary';
  cloudName: string;
  apiKey: string;
  uploadUrl: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
}

const UPLOAD_TICKET_TTL_MS = 5 * 60_000;

@Injectable()
export class MediaService {
  constructor(private readonly config: ConfigService) {}

  createImageUploadUrl(input: CreateImageUploadUrlDto): R2ImageUploadCredentials | CloudinaryImageUploadTicket {
    const provider = this.config.get<string>('MEDIA_STORAGE_PROVIDER', 'cloudinary')?.trim().toLowerCase();
    if (provider === 'cloudinary') return this.createCloudinaryUploadTicket(input);
    if (provider !== 'r2') throw new ServiceUnavailableException('IMAGE_STORAGE_NOT_CONFIGURED');

    return this.createR2UploadTicket(input);
  }

  private createCloudinaryUploadTicket(input: CreateImageUploadUrlDto): CloudinaryImageUploadTicket {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME')?.trim();
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY')?.trim();
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET')?.trim();
    const folderPrefix = this.config.get<string>('CLOUDINARY_FOLDER', 'shirone-mika')?.trim().replace(/^\/+|\/+$/g, '');
    if (
      !cloudName || !/^[a-z0-9_-]+$/i.test(cloudName)
      || !apiKey || !apiSecret
      || !folderPrefix || !/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(folderPrefix)
    ) {
      throw new ServiceUnavailableException('IMAGE_STORAGE_NOT_CONFIGURED');
    }

    const folder = `${folderPrefix}/${input.target}`;
    const publicId = randomUUID();
    const timestamp = Math.floor(Date.now() / 1000);
    const signedParameters = { folder, public_id: publicId, timestamp: String(timestamp) };
    const signaturePayload = Object.entries(signedParameters)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    const signature = createHash('sha1').update(`${signaturePayload}${apiSecret}`).digest('hex');

    return {
      provider: 'cloudinary',
      cloudName,
      apiKey,
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      timestamp,
      signature,
      folder,
      publicId,
    };
  }

  private createR2UploadTicket(input: CreateImageUploadUrlDto): R2ImageUploadCredentials {
    const mediaBaseUrl = this.config.get<string>('R2_MEDIA_BASE_URL')?.trim().replace(/\/$/, '');
    const signingSecret = this.config.get<string>('R2_UPLOAD_SIGNING_SECRET')?.trim();
    if (!mediaBaseUrl || !signingSecret || signingSecret.length < 32) {
      throw new ServiceUnavailableException('IMAGE_STORAGE_NOT_CONFIGURED');
    }

    let baseUrl: URL;
    try {
      baseUrl = new URL(mediaBaseUrl);
    } catch {
      throw new ServiceUnavailableException('IMAGE_STORAGE_NOT_CONFIGURED');
    }
    if (!['https:', 'http:'].includes(baseUrl.protocol)) {
      throw new ServiceUnavailableException('IMAGE_STORAGE_NOT_CONFIGURED');
    }

    const ticket: R2ImageUploadTicket = {
      key: `${input.target}/${randomUUID()}`,
      expiresAt: Date.now() + UPLOAD_TICKET_TTL_MS,
    };
    const encodedTicket = Buffer.from(JSON.stringify(ticket)).toString('base64url');
    const signature = createHmac('sha256', signingSecret).update(encodedTicket).digest('base64url');
    const token = `${encodedTicket}.${signature}`;

    return {
      provider: 'r2',
      uploadUrl: `${mediaBaseUrl}/r2-upload`,
      uploadToken: token,
      url: `${mediaBaseUrl}/r2-images/${ticket.key}`,
      expiresAt: new Date(ticket.expiresAt).toISOString(),
    };
  }
}
