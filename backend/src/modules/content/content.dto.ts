import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString, IsEmail, IsIn, IsOptional, IsString, IsUrl, MaxLength,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../../common/pagination';

export class LocalizedTextDto {
  @ApiProperty({ description: 'Vietnamese content', example: 'Nội dung tiếng Việt' })
  @Trim() @IsString() @MaxLength(5000) vi!: string;

  @ApiProperty({ description: 'English content', example: 'English content' })
  @Trim() @IsString() @MaxLength(5000) en!: string;
}

export class CharacterMetaDto {
  @ApiProperty({ example: '2024-06-01' })
  @IsString() @MaxLength(100) debutDate!: string;

  @ApiProperty({ example: '2000-05-25' })
  @IsString() @MaxLength(100) birthday!: string;

  @ApiProperty({ example: '160 cm' })
  @IsString() @MaxLength(50) height!: string;

  @ApiProperty({ example: '⭐' })
  @IsString() @MaxLength(50) oshiMark!: string;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) fanName!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) languages!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) affiliation!: LocalizedTextDto;
}

export class SocialLinksDto {
  @ApiProperty({ example: 'https://www.youtube.com/@shirone-mika' })
  @IsUrl({ require_protocol: true }) youtube!: string;

  @ApiProperty({ example: 'https://x.com/shirone_mika' })
  @IsUrl({ require_protocol: true }) x!: string;

  @ApiProperty({ example: 'https://www.facebook.com/' })
  @IsUrl({ require_protocol: true }) facebook!: string;

  @ApiProperty({ example: 'https://www.tiktok.com/@shirone.mika' })
  @IsUrl({ require_protocol: true }) tiktok!: string;
}

export class SiteContentDto {
  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) heroEyebrow!: LocalizedTextDto;

  @ApiProperty({ example: 'A Star Beyond the Sky' })
  @IsString() @MaxLength(120) heroTitle!: string;

  @ApiProperty({ example: '白音ミカ' })
  @IsString() @MaxLength(120) heroJapaneseName!: string;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) heroTagline!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) heroStatusBadge!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) aboutIntro!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) aboutLoreTitle!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) aboutLore!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) aboutGoalsTitle!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) aboutGoals!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) aboutDirection!: LocalizedTextDto;

  @ApiProperty({ type: () => CharacterMetaDto })
  @ValidateNested() @Type(() => CharacterMetaDto) characterMeta!: CharacterMetaDto;

  @ApiProperty({ example: 'hello@example.com' })
  @Trim() @IsEmail() @MaxLength(254) contactEmail!: string;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) contactNote!: LocalizedTextDto;

  @ApiProperty({ type: () => SocialLinksDto })
  @ValidateNested() @Type(() => SocialLinksDto) socials!: SocialLinksDto;
}

export class CreateNewsDto {
  @ApiProperty({ format: 'date-time', example: '2026-12-05T10:00:00.000Z' })
  @IsDateString() date!: string;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) tag!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) title!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) summary!: LocalizedTextDto;

  @ApiPropertyOptional({ enum: ['draft', 'published'], default: 'published' })
  @IsOptional() @IsIn(['draft', 'published']) publishState?: 'draft' | 'published';
}
export class UpdateNewsDto extends PartialType(CreateNewsDto) {}

export class CreateAchievementDto {
  @ApiProperty({ format: 'date-time', example: '2026-12-05T10:00:00.000Z' })
  @IsDateString() date!: string;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) title!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;

  @ApiPropertyOptional({ example: 'First live concert' })
  @IsOptional() @IsString() @MaxLength(100) imageLabel?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/achievement.jpg' })
  @IsOptional() @IsString() @MaxLength(2048) imageUrl?: string;

  @ApiPropertyOptional({ enum: ['draft', 'published'], default: 'published' })
  @IsOptional() @IsIn(['draft', 'published']) publishState?: 'draft' | 'published';
}
export class UpdateAchievementDto extends PartialType(CreateAchievementDto) {}

export class CreateEventDto {
  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) name!: LocalizedTextDto;

  @ApiProperty({ format: 'date-time', example: '2026-12-05T10:00:00.000Z' })
  @IsDateString() date!: string;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) location!: LocalizedTextDto;

  @ApiProperty({ enum: ['online', 'offline', 'festival'] })
  @IsIn(['online', 'offline', 'festival']) category!: 'online' | 'offline' | 'festival';

  @ApiProperty({ enum: ['upcoming', 'completed'] })
  @IsIn(['upcoming', 'completed']) eventStatus!: 'upcoming' | 'completed';

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;

  @ApiPropertyOptional({ example: 'Summer live' })
  @IsOptional() @IsString() @MaxLength(100) imageLabel?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/event.jpg' })
  @IsOptional() @IsString() @MaxLength(2048) imageUrl?: string;

  @ApiPropertyOptional({ enum: ['draft', 'published'], default: 'published' })
  @IsOptional() @IsIn(['draft', 'published']) publishState?: 'draft' | 'published';
}
export class UpdateEventDto extends PartialType(CreateEventDto) {}
