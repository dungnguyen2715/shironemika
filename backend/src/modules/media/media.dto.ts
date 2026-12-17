import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class CreateImageUploadUrlDto {
  @ApiProperty({ enum: ['products', 'events'] })
  @IsIn(['products', 'events'])
  target!: 'products' | 'events';
}
