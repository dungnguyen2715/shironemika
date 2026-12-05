import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Trim } from '../../common/pagination';

export class VerifyPaymentDto {
  @ApiProperty({ minimum: 1, example: 550000, description: 'Amount received in VND; must match the expected order amount.' })
  @IsInt() @Min(1) @Max(Number.MAX_SAFE_INTEGER)
  amountPaid!: number;

  @ApiProperty({ minLength: 3, maxLength: 160, example: 'BANK-REFERENCE-123' })
  @Trim() @IsString() @MinLength(3) @MaxLength(160)
  transactionReference!: string;

  @ApiProperty({ minLength: 3, maxLength: 500, example: 'Đã đối soát với sao kê ngân hàng' })
  @IsString() @Trim() @MinLength(3) @MaxLength(500)
  note!: string;
}
