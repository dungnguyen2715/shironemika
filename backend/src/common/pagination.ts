import { BadRequestException } from '@nestjs/common';
import { Transform, Type } from 'class-transformer';
import { IsInt, Max, Min, IsOptional, IsIn } from 'class-validator';

export class PaginationQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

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
