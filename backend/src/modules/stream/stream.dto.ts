import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Trim } from '../../common/pagination';

export class StreamQuery {
  @ApiPropertyOptional({ enum: ['home', 'videos', 'shorts', 'live', 'playlists'], default: 'home' })
  @IsOptional() @IsIn(['home', 'videos', 'shorts', 'live', 'playlists']) tab = 'home';

  @ApiPropertyOptional({ maxLength: 100, example: 'singing stream' })
  @IsOptional() @Trim() @IsString() @MaxLength(100) q?: string;

  @ApiPropertyOptional({ enum: ['all', 'singing', 'gaming', 'chatting', 'cover', 'collab', 'other'], default: 'all' })
  @IsOptional() @IsIn(['all', 'singing', 'gaming', 'chatting', 'cover', 'collab', 'other']) category = 'all';

  @ApiPropertyOptional({ maxLength: 100, description: 'Opaque continuation cursor for the Redis snapshot.' })
  @IsOptional() @IsString() @MaxLength(100) pageToken?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 50, default: 24 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit = 24;
}
