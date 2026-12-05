import { BadRequestException } from '@nestjs/common';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsInt, Max, Min, IsOptional, IsIn } from 'class-validator';

export class PaginationQuery {
  @ApiPropertyOptional({ type: Number, minimum: 1, default: 1, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 20, example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'desc';
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export function toMeta(page: number, limit: number, total: number): PageMeta {
  return { page, limit, total, pages: Math.ceil(total / limit) };
}

export function parsePageToken(token?: string): number | undefined {
  if (!token) return undefined;
  const parsed = Number(token);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1000) {
    throw new BadRequestException('INVALID_QUERY');
  }
  return parsed;
}

export const Trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
