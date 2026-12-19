import { Module } from '@nestjs/common';
import { AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard } from '../../common/auth';
import { PaymentsModule } from '../payments/payments.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [PaymentsModule],
  controllers: [OrdersController],
  providers: [OrdersService, AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard],
  exports: [OrdersService],
})
export class OrdersModule {}
