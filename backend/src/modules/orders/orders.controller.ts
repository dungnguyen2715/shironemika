import { Body, Controller, Get, Headers, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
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
  checkout(@Body() input: CheckoutDto, @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Headers('x-guest-order-key') guestKey: string | undefined, @CurrentUser() actor: RequestActor | undefined,
    @Res({ passthrough: true }) response: import('express').Response) {
    return this.orders.checkout(input, idempotencyKey, guestKey, actor, response);
  }

  @Get('orders/:id')
  @UseGuards(OptionalAccessTokenGuard)
  @ApiOperation({ summary: 'Read one owned member or guest order' })
  get(@Param('id') id: string, @CurrentUser() actor: RequestActor | undefined, @Req() request: AuthenticatedRequest) {
    return this.orders.getForActor(id, actor, request);
  }

  @Get('me/orders')
  @UseGuards(AccessTokenGuard)
  @ApiCookieAuth('mika_access')
  @ApiOperation({ summary: 'List only orders for the current account' })
  mine(@CurrentUser() actor: RequestActor, @Query() query: PaginationQuery) {
    return this.orders.listMine(actor, query);
  }
}
