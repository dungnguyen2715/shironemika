import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Trim } from '../../common/pagination';

export class VerifyPaymentDto {
  @ApiProperty({ example: 550000 })
  @IsInt() @Min(1) @Max(Number.MAX_SAFE_INTEGER)
  amountPaid!: number;

  @ApiProperty({ example: 'BANK-REFERENCE-123' })
  @Trim() @IsString() @MinLength(3) @MaxLength(160)
  transactionReference!: string;

  @IsString() @Trim() @MinLength(3) @MaxLength(500)
  note!: string;
}
