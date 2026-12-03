import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString, IsEmail, IsIn, IsOptional, IsString, IsUrl, MaxLength,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../../common/pagination';

export class LocalizedTextDto {
  @ApiProperty() @Trim() @IsString() @MaxLength(5000) vi!: string;
  @ApiProperty() @Trim() @IsString() @MaxLength(5000) en!: string;
}

export class CharacterMetaDto {
  @IsString() @MaxLength(100) debutDate!: string;
  @IsString() @MaxLength(100) birthday!: string;
  @IsString() @MaxLength(50) height!: string;
  @IsString() @MaxLength(50) oshiMark!: string;
  @ValidateNested() @Type(() => LocalizedTextDto) fanName!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) languages!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) affiliation!: LocalizedTextDto;
}

export class SocialLinksDto {
  @IsUrl({ require_protocol: true }) youtube!: string;
  @IsUrl({ require_protocol: true }) x!: string;
  @IsUrl({ require_protocol: true }) facebook!: string;
  @IsUrl({ require_protocol: true }) tiktok!: string;
}

export class SiteContentDto {
  @ValidateNested() @Type(() => LocalizedTextDto) heroEyebrow!: LocalizedTextDto;
  @IsString() @MaxLength(120) heroTitle!: string;
  @IsString() @MaxLength(120) heroJapaneseName!: string;
  @ValidateNested() @Type(() => LocalizedTextDto) heroTagline!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) heroStatusBadge!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) aboutIntro!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) aboutLoreTitle!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) aboutLore!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) aboutGoalsTitle!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) aboutGoals!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) aboutDirection!: LocalizedTextDto;
  @ValidateNested() @Type(() => CharacterMetaDto) characterMeta!: CharacterMetaDto;
  @Trim() @IsEmail() @MaxLength(254) contactEmail!: string;
  @ValidateNested() @Type(() => LocalizedTextDto) contactNote!: LocalizedTextDto;
  @ValidateNested() @Type(() => SocialLinksDto) socials!: SocialLinksDto;
}

export class CreateNewsDto {
  @IsDateString() date!: string;
  @ValidateNested() @Type(() => LocalizedTextDto) tag!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) title!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) summary!: LocalizedTextDto;
  @IsOptional() @IsIn(['draft', 'published']) publishState?: 'draft' | 'published';
}
export class UpdateNewsDto extends PartialType(CreateNewsDto) {}

export class CreateAchievementDto {
  @IsDateString() date!: string;
  @ValidateNested() @Type(() => LocalizedTextDto) title!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;
  @IsOptional() @IsString() @MaxLength(100) imageLabel?: string;
  @IsOptional() @IsString() @MaxLength(2048) imageUrl?: string;
  @IsOptional() @IsIn(['draft', 'published']) publishState?: 'draft' | 'published';
}
export class UpdateAchievementDto extends PartialType(CreateAchievementDto) {}

export class CreateEventDto {
  @ValidateNested() @Type(() => LocalizedTextDto) name!: LocalizedTextDto;
  @IsDateString() date!: string;
  @ValidateNested() @Type(() => LocalizedTextDto) location!: LocalizedTextDto;
  @IsIn(['online', 'offline', 'festival']) category!: 'online' | 'offline' | 'festival';
  @IsIn(['upcoming', 'completed']) eventStatus!: 'upcoming' | 'completed';
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;
  @IsOptional() @IsString() @MaxLength(100) imageLabel?: string;
  @IsOptional() @IsString() @MaxLength(2048) imageUrl?: string;
  @IsOptional() @IsIn(['draft', 'published']) publishState?: 'draft' | 'published';
}
export class UpdateEventDto extends PartialType(CreateEventDto) {}
