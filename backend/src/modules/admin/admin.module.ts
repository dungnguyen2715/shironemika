import { Module } from '@nestjs/common';
import { AccessTokenGuard, RolesGuard } from '../../common/auth';
import { NotificationsModule } from '../notifications/notifications.module';
import { OrdersModule } from '../orders/orders.module';
import { ProductsModule } from '../products/products.module';
import { AdminController } from './admin.controller';

@Module({
  imports: [OrdersModule, ProductsModule, NotificationsModule],
  controllers: [AdminController],
  providers: [AccessTokenGuard, RolesGuard],
})
export class AdminModule {}
