import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { StreamQuery } from './stream.dto';
import { StreamService } from './stream.service';

@ApiTags('stream')
@Controller('stream')
export class StreamController {
  constructor(private readonly stream: StreamService) {}
  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: 'Read synchronized YouTube Stream data from Redis' })
  @ApiOkResponse({ description: 'Cached channel, content sections and pagination metadata.' })
  @ApiServiceUnavailableResponse({ description: 'Initial YouTube synchronization has not populated the cache yet.' })
  read(@Query() query: StreamQuery) { return this.stream.read(query); }

  @Get('channel')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: 'Read cached YouTube channel profile and statistics' })
  @ApiServiceUnavailableResponse({ description: 'Initial YouTube synchronization has not populated the cache yet.' })
  readChannel() { return this.stream.readChannel(); }

  @Get('sync/status')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: 'Read safe YouTube background synchronization status' })
  @ApiOkResponse({ description: 'Last attempt, last success, per-job duration and safe error codes.' })
  readSyncStatus() { return this.stream.readSyncStatus(); }
}
