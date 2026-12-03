import { Module } from '@nestjs/common';
import { AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard } from '../../common/auth';
import { NotificationsModule } from '../notifications/notifications.module';
import { PaymentsModule } from '../payments/payments.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [PaymentsModule, NotificationsModule],
  controllers: [OrdersController],
  providers: [OrdersService, AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard],
  exports: [OrdersService],
})
export class OrdersModule {}
