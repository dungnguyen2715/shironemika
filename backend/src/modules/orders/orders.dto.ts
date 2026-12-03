import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayNotEmpty, ArrayUnique, IsArray, IsEmail, IsIn, IsInt, IsMongoId, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { PaginationQuery, Trim } from '../../common/pagination';

export class CheckoutLineDto {
  @ApiProperty({ example: '65b4e1900000000000000001' })
  @IsMongoId() productId!: string;
  @IsInt() @Min(1) @Max(50) quantity!: number;
}

export class CheckoutCustomerDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(120) name!: string;
  @Trim() @IsEmail() @MaxLength(254) email!: string;
  @Trim() @Matches(/^[+\d ()-]{9,24}$/) phone!: string;
}

export class CheckoutAddressDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(120) province!: string;
  @Trim() @IsString() @MinLength(1) @MaxLength(120) ward!: string;
  @Trim() @IsString() @MinLength(1) @MaxLength(500) addressDetail!: string;
  @IsIn(['standard']) deliveryMethod!: 'standard';
}

export class CheckoutDto {
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(20) @ArrayUnique((line: CheckoutLineDto) => line.productId)
  @ValidateNested({ each: true }) @Type(() => CheckoutLineDto)
  items!: CheckoutLineDto[];
  @ValidateNested() @Type(() => CheckoutCustomerDto) customer!: CheckoutCustomerDto;
  @ValidateNested() @Type(() => CheckoutAddressDto) shippingAddress!: CheckoutAddressDto;
}

export class AdminOrderQuery extends PaginationQuery {
  @IsOptional() @IsIn(['pending', 'confirmed', 'packing', 'shipped', 'completed', 'cancelled'])
  fulfillmentStatus?: string;
  @IsOptional() @IsIn(['unpaid', 'pending_verification', 'paid'])
  paymentStatus?: string;
  @IsOptional() @Trim() @IsString() @MaxLength(80)
  q?: string;
}

export class UpdateOrderStatusDto {
  @IsIn(['confirmed', 'packing', 'shipped', 'completed', 'cancelled'])
  status!: 'confirmed' | 'packing' | 'shipped' | 'completed' | 'cancelled';
  @Trim() @IsString() @MinLength(3) @MaxLength(500)
  reason!: string;
}
