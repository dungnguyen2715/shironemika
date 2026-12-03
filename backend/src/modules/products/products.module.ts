import { Module } from '@nestjs/common';
import { AccessTokenGuard, RolesGuard } from '../../common/auth';
import { AdminProductsController, ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  controllers: [ProductsController, AdminProductsController],
  providers: [ProductsService, AccessTokenGuard, RolesGuard],
  exports: [ProductsService],
})
export class ProductsModule {}
