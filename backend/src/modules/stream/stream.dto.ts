import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../common/pagination';

export class StreamQuery {
  @IsOptional() @IsIn(['home', 'videos', 'shorts', 'live', 'playlists']) tab = 'home';
  @IsOptional() @Trim() @IsString() @MaxLength(100) q?: string;
  @IsOptional() @IsIn(['all', 'singing', 'gaming', 'chatting', 'cover', 'collab', 'other']) category = 'all';
  @IsOptional() @IsString() @MaxLength(500) pageToken?: string;
}
