import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../common/pagination';

export class StreamQuery {
  @ApiPropertyOptional({ enum: ['home', 'videos', 'shorts', 'live', 'playlists'], default: 'home' })
  @IsOptional() @IsIn(['home', 'videos', 'shorts', 'live', 'playlists']) tab = 'home';

  @ApiPropertyOptional({ maxLength: 100, example: 'singing stream' })
  @IsOptional() @Trim() @IsString() @MaxLength(100) q?: string;

  @ApiPropertyOptional({ enum: ['all', 'singing', 'gaming', 'chatting', 'cover', 'collab', 'other'], default: 'all' })
  @IsOptional() @IsIn(['all', 'singing', 'gaming', 'chatting', 'cover', 'collab', 'other']) category = 'all';

  @ApiPropertyOptional({ maxLength: 500, description: 'Opaque continuation token returned by the YouTube provider.' })
  @IsOptional() @IsString() @MaxLength(500) pageToken?: string;
}
