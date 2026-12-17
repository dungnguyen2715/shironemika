import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateImageUploadUrlDto } from './media.dto';

interface CloudflareDirectUploadResult {
  id?: string;
  uploadURL?: string;
}

interface CloudflareApiResponse<T> {
  success?: boolean;
  result?: T;
}

@Injectable()
export class MediaService {
  constructor(private readonly config: ConfigService) {}

  async createImageUploadUrl(input: CreateImageUploadUrlDto) {
    const accountId = this.config.get<string>('CLOUDFLARE_IMAGES_ACCOUNT_ID')?.trim();
    const apiToken = this.config.get<string>('CLOUDFLARE_IMAGES_API_TOKEN')?.trim();
    if (!accountId || !apiToken) {
      throw new ServiceUnavailableException('IMAGE_STORAGE_NOT_CONFIGURED');
    }

    const body = new FormData();
    body.set('requireSignedURLs', 'false');
    body.set('metadata', JSON.stringify({ application: 'shironemika', target: input.target }));

    let response: Response;
    try {
      response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/images/v2/direct_upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiToken}` },
        body,
      });
    } catch {
      throw new ServiceUnavailableException('IMAGE_STORAGE_UNAVAILABLE');
    }

    let payload: CloudflareApiResponse<CloudflareDirectUploadResult>;
    try {
      payload = await response.json() as CloudflareApiResponse<CloudflareDirectUploadResult>;
    } catch {
      throw new BadGatewayException('IMAGE_UPLOAD_URL_CREATION_FAILED');
    }

    const result = payload.result;
    if (!response.ok || payload.success !== true || !result?.id || !result.uploadURL) {
      throw new BadGatewayException('IMAGE_UPLOAD_URL_CREATION_FAILED');
    }

    let uploadUrl: URL;
    try {
      uploadUrl = new URL(result.uploadURL);
    } catch {
      throw new BadGatewayException('IMAGE_UPLOAD_URL_CREATION_FAILED');
    }

    const [accountHash, imageId] = uploadUrl.pathname.split('/').filter(Boolean);
    if (
      uploadUrl.protocol !== 'https:'
      || uploadUrl.hostname !== 'upload.imagedelivery.net'
      || !accountHash
      || imageId !== result.id
    ) {
      throw new BadGatewayException('IMAGE_UPLOAD_URL_CREATION_FAILED');
    }

    return {
      imageId: result.id,
      uploadUrl: uploadUrl.toString(),
      url: `https://imagedelivery.net/${encodeURIComponent(accountHash)}/${encodeURIComponent(result.id)}/public`,
    };
  }
}
