import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, CurrentUser, RequestActor, Roles, RolesGuard } from '../../common/auth';
import { PaginationQuery } from '../../common/pagination';
import { ContentService } from './content.service';
import { CreateAchievementDto, CreateEventDto, CreateNewsDto, SiteContentDto, UpdateAchievementDto, UpdateEventDto, UpdateNewsDto } from './content.dto';

@ApiTags('content')
@Controller('content')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('site') @ApiOperation({ summary: 'Read public homepage and About content' })
  async site() { return { data: await this.content.getSite() }; }
  @Get('news') @ApiOperation({ summary: 'List published news' })
  news(@Query() query: PaginationQuery) { return this.content.listNews(query); }
  @Get('news/:id') @ApiOperation({ summary: 'Read one published news item' })
  newsDetail(@Param('id') id: string) { return this.content.getNews(id); }
  @Get('achievements') @ApiOperation({ summary: 'List published milestones' })
  achievements(@Query() query: PaginationQuery) { return this.content.listAchievements(query); }
  @Get('events') @ApiOperation({ summary: 'List published events' })
  events(@Query() query: PaginationQuery) { return this.content.listEvents(query); }
  @Get('events/:id') @ApiOperation({ summary: 'Read one published event' })
  eventDetail(@Param('id') id: string) { return this.content.getEvent(id); }
}

@ApiTags('admin content')
@ApiCookieAuth('mika_access')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
@Controller('admin/content')
export class AdminContentController {
  constructor(private readonly content: ContentService) {}

  @Get('site') site() { return this.content.getSite().then((data) => ({ data })); }
  @Put('site') @ApiOperation({ summary: 'Replace public site content' })
  siteUpdate(@Body() input: SiteContentDto) { return this.content.saveSite(input).then((data) => ({ data })); }

  @Get('news') news(@Query() query: PaginationQuery) { return this.content.adminList('news', query); }
  @Post('news') newsCreate(@Body() input: CreateNewsDto, @CurrentUser() actor: RequestActor) { return this.content.createNews(input, actor.id).then((data) => ({ data })); }
  @Patch('news/:id') newsUpdate(@Param('id') id: string, @Body() input: UpdateNewsDto, @CurrentUser() actor: RequestActor) { return this.content.updateNews(id, input, actor.id).then((data) => ({ data })); }
  @Delete('news/:id') newsArchive(@Param('id') id: string) { return this.content.archive('news', id).then((data) => ({ data })); }

  @Get('achievements') achievements(@Query() query: PaginationQuery) { return this.content.adminList('achievements', query); }
  @Post('achievements') achievementCreate(@Body() input: CreateAchievementDto, @CurrentUser() actor: RequestActor) { return this.content.createAchievement(input, actor.id).then((data) => ({ data })); }
  @Patch('achievements/:id') achievementUpdate(@Param('id') id: string, @Body() input: UpdateAchievementDto, @CurrentUser() actor: RequestActor) { return this.content.updateAchievement(id, input, actor.id).then((data) => ({ data })); }
  @Delete('achievements/:id') achievementArchive(@Param('id') id: string) { return this.content.archive('achievements', id).then((data) => ({ data })); }

  @Get('events') events(@Query() query: PaginationQuery) { return this.content.adminList('events', query); }
  @Post('events') eventCreate(@Body() input: CreateEventDto, @CurrentUser() actor: RequestActor) { return this.content.createEvent(input, actor.id).then((data) => ({ data })); }
  @Patch('events/:id') eventUpdate(@Param('id') id: string, @Body() input: UpdateEventDto, @CurrentUser() actor: RequestActor) { return this.content.updateEvent(id, input, actor.id).then((data) => ({ data })); }
  @Delete('events/:id') eventArchive(@Param('id') id: string) { return this.content.archive('events', id).then((data) => ({ data })); }
}
