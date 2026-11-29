import { Transform, Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
} from 'class-validator';

export class ListMoviesQueryDto {
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === undefined ? undefined : Number(value)))
  @IsInt({ message: 'genreId должен быть целым числом' })
  @Min(1, { message: 'genreId должен быть положительным числом' })
  genreId?: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'search должен быть строкой' })
  search?: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' || value === undefined ? 1 : Number(value)))
  @IsInt({ message: 'page должен быть целым числом' })
  @Min(1, { message: 'page не может быть меньше 1' })
  page: number = 1;

  @IsOptional()
  @Transform(({ value }) => (value === '' || value === undefined ? 20 : Number(value)))
  @IsInt({ message: 'limit должен быть целым числом' })
  @Min(1, { message: 'limit не может быть меньше 1' })
  @Max(100, { message: 'limit не может превышать 100' })
  limit: number = 20;
}

export class CreateMovieDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'tmdbId должен быть целым числом' })
  @Min(1, { message: 'tmdbId должен быть положительным числом' })
  tmdbId?: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Название фильма должно быть строкой' })
  @IsNotEmpty({ message: 'Название фильма обязательно' })
  title!: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Оригинальное название должно быть строкой' })
  originalTitle?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Описание должно быть строкой' })
  description?: string;

  @Type(() => Number)
  @IsInt({ message: 'Длительность должна быть целым числом' })
  @Min(1, { message: 'Длительность должна быть больше 0' })
  durationMinutes!: number;

  @Type(() => Number)
  @IsInt({ message: 'Год выхода должен быть целым числом' })
  @Min(1895, { message: 'Год выхода не может быть раньше 1895' })
  @Max(2100, { message: 'Год выхода не может быть позже 2100' })
  releaseYear!: number;

  @IsOptional()
  @IsUrl({}, { message: 'posterUrl должен быть корректным URL' })
  posterUrl?: string;

  @IsOptional()
  @IsUrl({}, { message: 'backdropUrl должен быть корректным URL' })
  backdropUrl?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Возрастной рейтинг должен быть строкой' })
  ageRating?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Рейтинг должен быть числом' })
  @Min(0, { message: 'Рейтинг не может быть меньше 0' })
  @Max(10, { message: 'Рейтинг не может быть больше 10' })
  rating?: number;

  @IsOptional()
  @IsArray({ message: 'genreIds должен быть массивом' })
  @ArrayNotEmpty({ message: 'genreIds не может быть пустым массивом' })
  @Type(() => Number)
  @IsInt({ each: true, message: 'Каждый genreId должен быть целым числом' })
  @Min(1, { each: true, message: 'Каждый genreId должен быть положительным' })
  genreIds?: number[];
}
