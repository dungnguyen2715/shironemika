import { createHash, randomUUID } from 'node:crypto';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateImageUploadSignatureDto } from './media.dto';

const ALLOWED_FORMATS = 'avif,jpg,jpeg,png,webp';

@Injectable()
export class MediaService {
  constructor(private readonly config: ConfigService) {}

  createImageUploadSignature(input: CreateImageUploadSignatureDto) {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME')?.trim();
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY')?.trim();
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET')?.trim();
    if (!cloudName || !apiKey || !apiSecret) {
      throw new ServiceUnavailableException('IMAGE_STORAGE_NOT_CONFIGURED');
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `shirone-mika/${input.target}`;
    const publicId = randomUUID();
    const params = {
      allowed_formats: ALLOWED_FORMATS,
      folder,
      overwrite: 'false',
      public_id: publicId,
      timestamp: String(timestamp),
    };
    const stringToSign = Object.entries(params)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    const signature = createHash('sha1').update(`${stringToSign}${apiSecret}`).digest('hex');

    return {
      cloudName,
      apiKey,
      timestamp,
      folder,
      publicId,
      allowedFormats: ALLOWED_FORMATS,
      overwrite: false,
      signature,
    };
  }
}
