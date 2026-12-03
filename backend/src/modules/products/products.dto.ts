import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayNotEmpty, IsArray, IsIn, IsInt, IsOptional, IsString,
  Matches, Max, MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';
import { PaginationQuery, Trim } from '../../common/pagination';
import { LocalizedTextDto } from '../content/content.dto';

export class ProductQuery extends PaginationQuery {
  @IsOptional() @IsIn(['albums', 'standee', 'prints', 'keychains'])
  category?: 'albums' | 'standee' | 'prints' | 'keychains';

  @IsOptional() @Trim() @IsString() @MaxLength(80)
  q?: string;

  @IsOptional() @IsIn(['price', 'createdAt', 'name.vi', 'name.en'])
  sort: string = 'createdAt';

  @IsOptional() @IsIn(['true', 'false'])
  inStock?: string;
}

export class CreateProductDto {
  @IsOptional() @Trim() @IsString() @MaxLength(32) sku?: string;
  @ApiProperty({ enum: ['albums', 'standee', 'prints', 'keychains'] })
  @IsIn(['albums', 'standee', 'prints', 'keychains']) category!: string;
  @ValidateNested() @Type(() => LocalizedTextDto) name!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;
  @IsInt() @Min(1) @Max(Number.MAX_SAFE_INTEGER) price!: number;
  @IsOptional() @IsInt() @Min(1) @Max(Number.MAX_SAFE_INTEGER) discountPrice?: number;
  @IsOptional() @IsInt() @Min(0) @Max(Number.MAX_SAFE_INTEGER) stock?: number;
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(12) @IsString({ each: true })
  @Matches(/^(?:\/mock\/[A-Za-z0-9._/-]+|https:\/\/[^\s]+)$/, { each: true })
  images!: string[];
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) accentTag?: LocalizedTextDto;
  @IsOptional() @IsString() @MaxLength(200) dimensions?: string;
  @IsOptional() @IsIn(['active', 'archived']) status?: 'active' | 'archived';
}

export class UpdateProductDto extends PartialType(OmitType(CreateProductDto, ['stock'] as const)) {}

export class InventoryAdjustmentDto {
  @ApiProperty({ description: 'Non-zero signed quantity adjustment' })
  @IsInt() @Min(-100000) @Max(100000)
  delta!: number;
  @IsString() @Trim() @MinLength(3) @MaxLength(500)
  reason!: string;
}
