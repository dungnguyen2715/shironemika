import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { ApiOkResponse, ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { Connection, MongooseError } from 'mongoose';
import { RedisCacheService } from '../../common/redis/redis-cache.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly config: ConfigService,
    private readonly redis: RedisCacheService,
  ) {}

  @Get('live')
  @ApiOperation({ summary: 'Check that the API process is running' })
  @ApiOkResponse({ description: 'The API process is alive.' })
  live() { return { data: { status: 'ok' } }; }

  @Get('ready')
  @ApiOperation({ summary: 'Check database and configured cache readiness' })
  @ApiOkResponse({ description: 'MongoDB is connected; cache status is included.' })
  @ApiServiceUnavailableResponse({ description: 'MongoDB or a required Redis cache is unavailable.' })
  async ready() {
    if (this.connection.readyState !== 1) throw new ServiceUnavailableException('DATABASE_UNAVAILABLE');
    try {
      await this.connection.db?.admin().ping();
    } catch (error) {
      if (error instanceof MongooseError) throw new ServiceUnavailableException('DATABASE_UNAVAILABLE');
      throw new ServiceUnavailableException('DATABASE_UNAVAILABLE');
    }
    const redisHealthy = await this.redis.isHealthy();
    const redisRequired = this.config.get<string>('REDIS_REQUIRED') === 'true';
    if (redisRequired && !redisHealthy) throw new ServiceUnavailableException('CACHE_UNAVAILABLE');
    return { data: { status: 'ready', database: 'connected', cache: redisHealthy ? 'connected' : 'degraded' } };
  }
}
