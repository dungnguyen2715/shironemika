import { Module } from '@nestjs/common';
import { AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard } from '../../common/auth';
import { NotificationsModule } from '../notifications/notifications.module';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  imports: [NotificationsModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard],
  exports: [PaymentsService],
})
export class PaymentsModule {}
