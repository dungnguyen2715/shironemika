import { Body, Controller, Get, Headers, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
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
  @ApiHeader({ name: 'X-Guest-Order-Key', required: false, description: 'Required for guest checkout; use a random value with at least 32 characters.', schema: { type: 'string', minLength: 32, maxLength: 128 } })
  @ApiBadRequestResponse({ description: 'The checkout payload or required idempotency/guest key is invalid.' })
  @ApiConflictResponse({ description: 'A product is unavailable, stock is insufficient, or the idempotency key was reused with another request.' })
  @ApiServiceUnavailableResponse({ description: 'The order was created, but its PayOS link is unavailable. Retry checkout with the same idempotency key to recover or create the link.' })
  checkout(@Body() input: CheckoutDto, @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Headers('x-guest-order-key') guestKey: string | undefined, @CurrentUser() actor: RequestActor | undefined,
    @Res({ passthrough: true }) response: import('express').Response) {
    return this.orders.checkout(input, idempotencyKey, guestKey, actor, response);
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
