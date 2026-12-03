import { Module } from '@nestjs/common';
import { AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard } from '../../common/auth';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard],
  exports: [PaymentsService],
})
export class PaymentsModule {}
