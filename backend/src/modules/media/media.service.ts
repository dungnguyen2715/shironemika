import { createHmac, randomUUID } from 'node:crypto';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateImageUploadUrlDto } from './media.dto';

interface R2ImageUploadTicket {
  key: string;
  expiresAt: number;
}

const UPLOAD_TICKET_TTL_MS = 5 * 60_000;

@Injectable()
export class MediaService {
  constructor(private readonly config: ConfigService) {}

  createImageUploadUrl(input: CreateImageUploadUrlDto) {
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
      uploadUrl: `${mediaBaseUrl}/r2-upload`,
      uploadToken: token,
      url: `${mediaBaseUrl}/r2-images/${ticket.key}`,
      expiresAt: new Date(ticket.expiresAt).toISOString(),
    };
  }
}
