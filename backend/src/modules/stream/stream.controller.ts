import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { StreamQuery } from './stream.dto';
import { StreamService } from './stream.service';

@ApiTags('stream')
@Controller('stream')
export class StreamController {
  constructor(private readonly stream: StreamService) {}
  @Get()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Read YouTube channel/video data from the server-side cache' })
  @ApiServiceUnavailableResponse({ description: 'YouTube is not configured and no usable cached response is available.' })
  read(@Query() query: StreamQuery) { return this.stream.read(query); }
}
