import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../common/pagination';

export class RegisterDto {
  @ApiProperty({ example: 'Minh Anh Nguyen' })
  @Trim() @IsString() @MinLength(1) @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'you@example.com' })
  @Trim() @IsEmail() @MaxLength(254)
  email!: string;

  @ApiProperty({ minLength: 12, example: 'Use-a-long-unique-passphrase' })
  @IsString() @MinLength(12) @MaxLength(128)
  password!: string;

  @ApiProperty({ required: false })
  @IsOptional() @Trim() @IsString() @Matches(/^[+\d ()-]{9,24}$/)
  phone?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'you@example.com' })
  @Trim() @IsEmail() @MaxLength(254)
  email!: string;

  @ApiProperty()
  @IsString() @MinLength(1) @MaxLength(128)
  password!: string;
}
