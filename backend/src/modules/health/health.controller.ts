import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOkResponse, ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { Connection, MongooseError } from 'mongoose';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get('live')
  @ApiOperation({ summary: 'Check that the API process is running' })
  @ApiOkResponse({ description: 'The API process is alive.' })
  live() { return { data: { status: 'ok' } }; }

  @Get('ready')
  @ApiOperation({ summary: 'Check database readiness' })
  @ApiOkResponse({ description: 'MongoDB is connected and responding to ping.' })
  @ApiServiceUnavailableResponse({ description: 'MongoDB is unavailable.' })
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
