import { Controller, Param, Post, Req, UseGuards, Body } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, AuthenticatedRequest, CurrentUser, OptionalAccessTokenGuard, RequestActor, Roles, RolesGuard } from '../../common/auth';
import { PaymentsService } from './payments.service';
import { VerifyPaymentDto } from './payments.dto';

@ApiTags('payments')
@Controller()
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('orders/:id/payment-submissions')
  @UseGuards(OptionalAccessTokenGuard)
  @ApiOperation({ summary: 'Record buyer transfer self-report; does not mark payment paid' })
  report(@Param('id') id: string, @CurrentUser() actor: RequestActor | undefined, @Req() request: AuthenticatedRequest) {
    return this.payments.reportTransfer(id, actor, request);
  }

  @Post('admin/orders/:id/payment-verification')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles('admin')
  @ApiCookieAuth('mika_access')
  @ApiOperation({ summary: 'Manually verify a reported bank transfer' })
  verify(@Param('id') id: string, @Body() input: VerifyPaymentDto, @CurrentUser() actor: RequestActor, @Req() request: AuthenticatedRequest) {
    return this.payments.verifyPayment(id, input, actor, request.requestId);
  }
}
