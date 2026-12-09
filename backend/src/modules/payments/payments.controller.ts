import { Body, Controller, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCookieAuth, ApiNotFoundResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Webhook } from '@payos/node';
import { AccessTokenGuard, AuthenticatedRequest, CurrentUser, OptionalAccessTokenGuard, RequestActor, Roles, RolesGuard } from '../../common/auth';
import { PaymentsService } from './payments.service';
import { VerifyPaymentDto } from './payments.dto';

@ApiTags('payments')
@Controller()
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('payments/payos/webhook')
  @HttpCode(200)
  @ApiOperation({ summary: 'Receive and verify PayOS payment notifications' })
  @ApiBadRequestResponse({ description: 'The PayOS webhook signature or payload is invalid.' })
  payosWebhook(@Body() payload: Webhook) {
    return this.payments.handlePayosWebhook(payload);
  }

  @Post('orders/:id/payment-submissions')
  @UseGuards(OptionalAccessTokenGuard)
  @ApiOperation({ summary: 'Record buyer payment self-report; does not mark payment paid' })
  @ApiNotFoundResponse({ description: 'The order is not found or cannot be accessed.' })
  report(@Param('id') id: string, @CurrentUser() actor: RequestActor | undefined, @Req() request: AuthenticatedRequest) {
    return this.payments.reportTransfer(id, actor, request);
  }

  @Post('admin/orders/:id/payment-verification')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles('admin')
  @ApiCookieAuth('mika_access')
  @ApiOperation({ summary: 'Manually verify a reported payment' })
  @ApiBadRequestResponse({ description: 'The verification payload failed validation.' })
  @ApiConflictResponse({ description: 'The payment was not reported, is already verified, or the paid amount does not match.' })
  @ApiUnauthorizedResponse({ description: 'An authenticated administrator session is required.' })
  verify(@Param('id') id: string, @Body() input: VerifyPaymentDto, @CurrentUser() actor: RequestActor, @Req() request: AuthenticatedRequest) {
    return this.payments.verifyPayment(id, input, actor, request.requestId);
  }
}
