import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCookieAuth, ApiHeader, ApiOperation, ApiServiceUnavailableResponse, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AccessTokenGuard, AuthenticatedRequest, CurrentUser, OptionalAccessTokenGuard, RequestActor } from '../../common/auth';
import { PaginationQuery } from '../../common/pagination';
import { CheckoutDto } from './orders.dto';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@Controller()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post('orders/checkout')
  @UseGuards(OptionalAccessTokenGuard)
  @ApiOperation({ summary: 'Create checkout order with server-calculated prices and stock reservation' })
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Stable key reused when retrying the same checkout request.', schema: { type: 'string', minLength: 16, maxLength: 128 } })
  @ApiHeader({ name: 'X-Guest-Order-Key', required: false, description: 'Optional legacy guest key. The server issues an HttpOnly recovery key when omitted.', schema: { type: 'string', minLength: 32, maxLength: 128 } })
  @ApiBadRequestResponse({ description: 'The checkout payload or idempotency key is invalid.' })
  @ApiConflictResponse({ description: 'A product is unavailable, stock is insufficient, or the idempotency key was reused with another request.' })
  @ApiServiceUnavailableResponse({ description: 'Checkout creation is temporarily unavailable; retry using the same idempotency key to safely recover it.' })
  checkout(@Body() input: CheckoutDto, @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Headers('x-guest-order-key') guestKey: string | undefined, @CurrentUser() actor: RequestActor | undefined,
    @Req() request: AuthenticatedRequest, @Res({ passthrough: true }) response: import('express').Response) {
    return this.orders.checkout(input, idempotencyKey, guestKey, actor, request, response);
  }

  @Post('orders/checkout/recover')
  @UseGuards(OptionalAccessTokenGuard)
  @ApiOperation({ summary: 'Recover a checkout created before the browser received its response' })
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'The stable key used for the original checkout.' })
  @ApiHeader({ name: 'X-Guest-Order-Key', required: false, description: 'Required to recover a guest checkout.' })
  recoverCheckout(@Headers('idempotency-key') idempotencyKey: string | undefined,
    @Headers('x-guest-order-key') guestKey: string | undefined, @CurrentUser() actor: RequestActor | undefined,
    @Req() request: AuthenticatedRequest, @Res({ passthrough: true }) response: import('express').Response) {
    return this.orders.recoverCheckout(idempotencyKey, guestKey, actor, request, response);
  }

  @Post('orders/:id/payment-link')
  @HttpCode(HttpStatus.OK)
  @UseGuards(OptionalAccessTokenGuard)
  @ApiOperation({ summary: 'Retry creating the PayOS link for an owned pending order' })
  @ApiConflictResponse({ description: 'The payment window has expired.' })
  @ApiServiceUnavailableResponse({ description: 'PayOS did not provide a usable payment link.' })
  retryPaymentLink(@Param('id') id: string, @CurrentUser() actor: RequestActor | undefined, @Req() request: AuthenticatedRequest) {
    return this.orders.retryPaymentLink(id, actor, request);
  }

  @Get('orders/:id')
  @UseGuards(OptionalAccessTokenGuard)
  @ApiOperation({ summary: 'Read one owned member or guest order' })
  @ApiUnauthorizedResponse({ description: 'The requester does not have valid access to the order.' })
  get(@Param('id') id: string, @CurrentUser() actor: RequestActor | undefined, @Req() request: AuthenticatedRequest) {
    return this.orders.getForActor(id, actor, request);
  }

  @Get('me/orders')
  @UseGuards(AccessTokenGuard)
  @ApiCookieAuth('mika_access')
  @ApiOperation({ summary: 'List only orders for the current account' })
  @ApiUnauthorizedResponse({ description: 'An authenticated customer session is required.' })
  mine(@CurrentUser() actor: RequestActor, @Query() query: PaginationQuery) {
    return this.orders.listMine(actor, query);
  }
}
