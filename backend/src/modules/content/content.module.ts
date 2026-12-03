import { Module } from '@nestjs/common';
import { AccessTokenGuard, RolesGuard } from '../../common/auth';
import { ContentController, AdminContentController } from './content.controller';
import { ContentService } from './content.service';

@Module({
  controllers: [ContentController, AdminContentController],
  providers: [ContentService, AccessTokenGuard, RolesGuard],
  exports: [ContentService],
})
export class ContentModule {}
