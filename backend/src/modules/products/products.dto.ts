import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayNotEmpty, IsArray, IsIn, IsInt, IsOptional, IsString,
  Matches, Max, MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';
import { PaginationQuery, Trim } from '../../common/pagination';
import { LocalizedTextDto } from '../content/content.dto';

export class ProductQuery extends PaginationQuery {
  @ApiPropertyOptional({ enum: ['albums', 'standee', 'prints', 'keychains'] })
  @IsOptional() @IsIn(['albums', 'standee', 'prints', 'keychains'])
  category?: 'albums' | 'standee' | 'prints' | 'keychains';

  @ApiPropertyOptional({ maxLength: 80, example: 'album' })
  @IsOptional() @Trim() @IsString() @MaxLength(80)
  q?: string;

  @ApiPropertyOptional({ enum: ['price', 'createdAt', 'name.vi', 'name.en'], default: 'createdAt' })
  @IsOptional() @IsIn(['price', 'createdAt', 'name.vi', 'name.en'])
  sort: string = 'createdAt';

  @ApiPropertyOptional({ enum: ['true', 'false'] })
  @IsOptional() @IsIn(['true', 'false'])
  inStock?: string;
}

export class CreateProductDto {
  @ApiPropertyOptional({ maxLength: 32, example: 'MIKA-ALBUM-01' })
  @IsOptional() @Trim() @IsString() @MaxLength(32) sku?: string;
  @ApiProperty({ enum: ['albums', 'standee', 'prints', 'keychains'] })
  @IsIn(['albums', 'standee', 'prints', 'keychains']) category!: string;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) name!: LocalizedTextDto;

  @ApiProperty({ type: () => LocalizedTextDto })
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;

  @ApiProperty({ minimum: 1, example: 150000, description: 'Price in VND before any discount.' })
  @IsInt() @Min(1) @Max(Number.MAX_SAFE_INTEGER) price!: number;

  @ApiPropertyOptional({ minimum: 1, example: 120000, description: 'Optional discounted price in VND; must be lower than price.' })
  @IsOptional() @IsInt() @Min(1) @Max(Number.MAX_SAFE_INTEGER) discountPrice?: number;

  @ApiPropertyOptional({ minimum: 0, example: 24, default: 0 })
  @IsOptional() @IsInt() @Min(0) @Max(Number.MAX_SAFE_INTEGER) stock?: number;

  @ApiProperty({ type: String, isArray: true, minItems: 1, maxItems: 12, example: ['/mock/merch-album.jpg'] })
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(12) @IsString({ each: true })
  @Matches(/^(?:\/mock\/[A-Za-z0-9._/-]+|https:\/\/[^\s]+)$/, { each: true })
  images!: string[];
  @ApiPropertyOptional({ type: () => LocalizedTextDto })
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) accentTag?: LocalizedTextDto;

  @ApiPropertyOptional({ maxLength: 200, example: '20 x 30 cm' })
  @IsOptional() @IsString() @MaxLength(200) dimensions?: string;

  @ApiPropertyOptional({ enum: ['active', 'archived'], default: 'active' })
  @IsOptional() @IsIn(['active', 'archived']) status?: 'active' | 'archived';
}

export class UpdateProductDto extends PartialType(OmitType(CreateProductDto, ['stock'] as const)) {}

export class InventoryAdjustmentDto {
  @ApiProperty({ description: 'Non-zero signed quantity adjustment' })
  @IsInt() @Min(-100000) @Max(100000)
  delta!: number;

  @ApiProperty({ minLength: 3, maxLength: 500, example: 'Received new stock shipment' })
  @IsString() @Trim() @MinLength(3) @MaxLength(500)
  reason!: string;
}
