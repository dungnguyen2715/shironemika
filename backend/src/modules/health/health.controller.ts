import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Connection, MongooseError } from 'mongoose';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get('live')
  @ApiOperation({ summary: 'Check that the API process is running' })
  live() { return { data: { status: 'ok' } }; }

  @Get('ready')
  @ApiOperation({ summary: 'Check database readiness' })
  async ready() {
    if (this.connection.readyState !== 1) throw new ServiceUnavailableException('DATABASE_UNAVAILABLE');
    try {
      await this.connection.db?.admin().ping();
      return { data: { status: 'ready', database: 'connected' } };
    } catch (error) {
      if (error instanceof MongooseError) throw new ServiceUnavailableException('DATABASE_UNAVAILABLE');
      throw new ServiceUnavailableException('DATABASE_UNAVAILABLE');
    }
  }
}
