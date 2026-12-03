import { Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, Roles, RolesGuard } from '../../common/auth';
import { NotificationsService } from './notifications.service';

@ApiTags('admin notifications')
@ApiCookieAuth('mika_access')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
@Controller('admin/notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get() @ApiOperation({ summary: 'List pending or failed owner email notifications' })
  list(@Query('page', new ParseIntPipe({ optional: true })) page = 1, @Query('limit', new ParseIntPipe({ optional: true })) limit = 20) {
    return this.notifications.list(Math.max(1, page), Math.min(100, Math.max(1, limit)));
  }

  @Post(':id/retry') @ApiOperation({ summary: 'Retry one failed/pending owner notification' })
  retry(@Param('id') id: string) { return this.notifications.retry(id); }
}
