import { Body, Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { ApiConflictResponse, ApiCookieAuth, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AccessTokenGuard, CurrentUser, RequestActor, Roles, RolesGuard, AuthenticatedRequest } from '../../common/auth';
import { PaginationQuery } from '../../common/pagination';
import { AdminOrderQuery, UpdateOrderStatusDto } from '../orders/orders.dto';
import { OrdersService } from '../orders/orders.service';
import { ProductsService } from '../products/products.service';

@ApiTags('admin')
@ApiCookieAuth('mika_access')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly orders: OrdersService,
    private readonly products: ProductsService,
  ) {}

  @Get('overview') @ApiOperation({ summary: 'Read dashboard counts and paid merchandise subtotal' })
  async overview() {
    const [orders, products] = await Promise.all([this.orders.overview(), this.products.overview()]);
    return { data: { ...orders, ...products } };
  }

  @Get('orders') @ApiOperation({ summary: 'List/filter operational orders' })
  orderList(@Query() query: AdminOrderQuery) { return this.orders.adminList(query); }

  @Get('orders/:id') @ApiOperation({ summary: 'Read full order and payment detail' })
  orderDetail(@Param('id') id: string) { return this.orders.adminDetail(id); }

  @Patch('orders/:id/status') @ApiOperation({ summary: 'Advance fulfillment status with an audit reason' })
  @ApiConflictResponse({ description: 'The transition is invalid or payment has not been verified.' })
  updateOrderStatus(@Param('id') id: string, @Body() input: UpdateOrderStatusDto, @CurrentUser() actor: RequestActor, @Req() request: AuthenticatedRequest) {
    return this.orders.updateStatus(id, input, actor, request.requestId);
  }

  @Get('customers') @ApiOperation({ summary: 'List registered customers and deduplicated guest buyers' })
  customers(@Query() query: PaginationQuery) { return this.orders.listCustomerSummaries(query); }

  @Get('customers/:id') @ApiOperation({ summary: 'Read one member or guest customer history' })
  customer(@Param('id') id: string, @Query() query: PaginationQuery) { return this.orders.customerDetail(id, query); }
}
