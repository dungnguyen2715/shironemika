import { Module } from '@nestjs/common';
import { AccessTokenGuard, RolesGuard } from '../../common/auth';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, AccessTokenGuard, RolesGuard],
  exports: [NotificationsService],
})
export class NotificationsModule {}
