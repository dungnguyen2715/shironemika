import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBadRequestResponse, ApiCookieAuth, ApiNotFoundResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, CurrentUser, RequestActor, Roles, RolesGuard } from '../../common/auth';
import { AuthenticatedRequest } from '../../common/auth';
import { Req } from '@nestjs/common';
import { CreateProductDto, InventoryAdjustmentDto, ProductQuery, UpdateProductDto } from './products.dto';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}
  @Get() @ApiOperation({ summary: 'List active products' })
  list(@Query() query: ProductQuery) { return this.products.listPublic(query); }
  @Get(':id') @ApiOperation({ summary: 'Read one active product' }) @ApiNotFoundResponse({ description: 'The active product does not exist.' })
  detail(@Param('id') id: string) { return this.products.getPublic(id); }
}

@ApiTags('admin products')
@ApiCookieAuth('mika_access')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
@Controller('admin/products')
export class AdminProductsController {
  constructor(private readonly products: ProductsService) {}
  @Get() list(@Query() query: ProductQuery) { return this.products.listAdmin(query); }
  @Post() @ApiOperation({ summary: 'Create a product' }) @ApiBadRequestResponse({ description: 'The payload or discount price failed validation.' })
  create(@Body() input: CreateProductDto, @CurrentUser() actor: RequestActor) { return this.products.create(input, actor.id); }
  @Patch(':id') @ApiOperation({ summary: 'Update product content and price' }) @ApiBadRequestResponse({ description: 'The payload or discount price failed validation.' }) @ApiNotFoundResponse({ description: 'The product does not exist or is archived.' })
  update(@Param('id') id: string, @Body() input: UpdateProductDto, @CurrentUser() actor: RequestActor) { return this.products.update(id, input, actor.id); }
  @Delete(':id') @ApiOperation({ summary: 'Archive product without deleting order snapshots' }) @ApiNotFoundResponse({ description: 'The product does not exist.' })
  archive(@Param('id') id: string, @CurrentUser() actor: RequestActor) { return this.products.archive(id, actor.id); }
  @Post(':id/inventory-adjustments') @ApiOperation({ summary: 'Apply audited stock adjustment' }) @ApiBadRequestResponse({ description: 'The quantity adjustment or reason failed validation.' })
  adjust(@Param('id') id: string, @Body() input: InventoryAdjustmentDto, @CurrentUser() actor: RequestActor, @Req() request: AuthenticatedRequest) {
    return this.products.adjustStock(id, input, actor.id, request.requestId);
  }
}
