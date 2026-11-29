import { SessionType } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';

export class ListSessionsQueryDto {
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString({ message: 'Дата должна быть строкой' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Дата должна быть в формате YYYY-MM-DD' })
  date?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' && value.trim() ? value.trim() : undefined))
  @IsString({ message: 'movieId должен быть строкой' })
  movieId?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' && value.trim() ? value.trim() : undefined))
  @IsString({ message: 'hallId должен быть строкой' })
  hallId?: string;
}

export class CreateSessionDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'ID фильма должен быть строкой' })
  @IsNotEmpty({ message: 'ID фильма обязателен' })
  movieId!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'ID зала должен быть строкой' })
  @IsNotEmpty({ message: 'ID зала обязателен' })
  hallId!: string;

  @IsISO8601({}, { message: 'startTime должен быть в формате ISO 8601' })
  startTime!: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Базовая цена должна быть числом' })
  @Min(0.01, { message: 'Базовая цена должна быть больше 0' })
  basePrice!: number;

  @IsOptional()
  @IsEnum(SessionType, { message: 'Недопустимый тип сеанса (FORMAT_2D, FORMAT_3D, FORMAT_IMAX)' })
  sessionType: SessionType = SessionType.FORMAT_2D;
}
