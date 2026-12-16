import { Module } from '@nestjs/common';
import { AccessTokenGuard, RolesGuard } from '../../common/auth';
import { AdminMediaController } from './media.controller';
import { MediaService } from './media.service';

@Module({
  controllers: [AdminMediaController],
  providers: [MediaService, AccessTokenGuard, RolesGuard],
})
export class MediaModule {}
