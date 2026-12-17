import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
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
  @ApiOperation({ summary: 'Create a short-lived Cloudflare Images direct upload URL' })
  async createUploadUrl(@Body() input: CreateImageUploadUrlDto) {
    return { data: await this.media.createImageUploadUrl(input) };
  }
}
