import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AccessTokenGuard, Roles, RolesGuard } from '../../common/auth';
import { CreateImageUploadUrlDto } from './media.dto';
import { MediaService } from './media.service';

@ApiTags('admin media')
@ApiCookieAuth('mika_access')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
@Controller('admin/media')
export class AdminMediaController {
  constructor(private readonly media: MediaService) {}

  @Post('upload-url')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Create signed image upload credentials for the configured storage provider' })
  async createUploadUrl(@Body() input: CreateImageUploadUrlDto) {
    return { data: await this.media.createImageUploadUrl(input) };
  }
}
