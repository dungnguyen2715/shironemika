import { Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiNotFoundResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, Roles, RolesGuard } from '../../common/auth';
import { NotificationsService } from './notifications.service';

@ApiTags('admin notifications')
@ApiCookieAuth('mika_access')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
@Controller('admin/notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get() @ApiOperation({ summary: 'List pending or failed admin emails for paid orders' })
  @ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, default: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, minimum: 1, maximum: 100, default: 20 })
  list(@Query('page', new ParseIntPipe({ optional: true })) page = 1, @Query('limit', new ParseIntPipe({ optional: true })) limit = 20) {
    return this.notifications.list(Math.max(1, page), Math.min(100, Math.max(1, limit)));
  }

  @Post(':id/retry') @ApiOperation({ summary: 'Retry one failed/pending paid-order admin email' })
  @ApiNotFoundResponse({ description: 'The notification does not exist.' })
  retry(@Param('id') id: string) { return this.notifications.retry(id); }
}
