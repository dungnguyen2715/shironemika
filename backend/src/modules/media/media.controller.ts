import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, Roles, RolesGuard } from '../../common/auth';
import { CreateImageUploadSignatureDto } from './media.dto';
import { MediaService } from './media.service';

@ApiTags('admin media')
@ApiCookieAuth('mika_access')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
@Controller('admin/media')
export class AdminMediaController {
  constructor(private readonly media: MediaService) {}

  @Post('upload-signature')
  @ApiOperation({ summary: 'Create a short-lived Cloudinary image upload signature' })
  createUploadSignature(@Body() input: CreateImageUploadSignatureDto) {
    return { data: this.media.createImageUploadSignature(input) };
  }
}
