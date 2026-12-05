import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayNotEmpty, ArrayUnique, IsArray, IsEmail, IsIn, IsInt, IsMongoId, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { PaginationQuery, Trim } from '../../common/pagination';

export class CheckoutLineDto {
  @ApiProperty({ example: '65b4e1900000000000000001' })
  @IsMongoId() productId!: string;

  @ApiProperty({ minimum: 1, maximum: 50, example: 2 })
  @IsInt() @Min(1) @Max(50) quantity!: number;
}

export class CheckoutCustomerDto {
  @ApiProperty({ example: 'Minh Anh Nguyen' })
  @Trim() @IsString() @MinLength(1) @MaxLength(120) name!: string;

  @ApiProperty({ example: 'you@example.com' })
  @Trim() @IsEmail() @MaxLength(254) email!: string;

  @ApiProperty({ example: '+84901234567' })
  @Trim() @Matches(/^[+\d ()-]{9,24}$/) phone!: string;
}

export class CheckoutAddressDto {
  @ApiProperty({ example: 'Ho Chi Minh City' })
  @Trim() @IsString() @MinLength(1) @MaxLength(120) province!: string;

  @ApiProperty({ example: 'Ben Nghe Ward' })
  @Trim() @IsString() @MinLength(1) @MaxLength(120) ward!: string;

  @ApiProperty({ example: '42 Le Loi Street' })
  @Trim() @IsString() @MinLength(1) @MaxLength(500) addressDetail!: string;

  @ApiProperty({ enum: ['standard'], example: 'standard' })
  @IsIn(['standard']) deliveryMethod!: 'standard';
}

export class CheckoutDto {
  @ApiProperty({ type: () => CheckoutLineDto, isArray: true, minItems: 1, maxItems: 20 })
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(20) @ArrayUnique((line: CheckoutLineDto) => line.productId)
  @ValidateNested({ each: true }) @Type(() => CheckoutLineDto)
  items!: CheckoutLineDto[];

  @ApiProperty({ type: () => CheckoutCustomerDto })
  @ValidateNested() @Type(() => CheckoutCustomerDto) customer!: CheckoutCustomerDto;

  @ApiProperty({ type: () => CheckoutAddressDto })
  @ValidateNested() @Type(() => CheckoutAddressDto) shippingAddress!: CheckoutAddressDto;
}

export class AdminOrderQuery extends PaginationQuery {
  @ApiPropertyOptional({ enum: ['pending', 'confirmed', 'packing', 'shipped', 'completed', 'cancelled'] })
  @IsOptional() @IsIn(['pending', 'confirmed', 'packing', 'shipped', 'completed', 'cancelled'])
  fulfillmentStatus?: string;

  @ApiPropertyOptional({ enum: ['unpaid', 'pending_verification', 'paid'] })
  @IsOptional() @IsIn(['unpaid', 'pending_verification', 'paid'])
  paymentStatus?: string;

  @ApiPropertyOptional({ maxLength: 80, example: 'MIKA-2026' })
  @IsOptional() @Trim() @IsString() @MaxLength(80)
  q?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['confirmed', 'packing', 'shipped', 'completed', 'cancelled'] })
  @IsIn(['confirmed', 'packing', 'shipped', 'completed', 'cancelled'])
  status!: 'confirmed' | 'packing' | 'shipped' | 'completed' | 'cancelled';

  @ApiProperty({ minLength: 3, maxLength: 500, example: 'Đã đóng gói để giao hàng' })
  @Trim() @IsString() @MinLength(3) @MaxLength(500)
  reason!: string;
}
