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
  page = 1;
  limit = 20;
}

Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (value === '' || value === undefined ? undefined : Number(value))),
    IsInt({ message: 'genreId должен быть целым числом' }),
    Min(1, { message: 'genreId должен быть положительным числом' }),
  ],
  ListMoviesQueryDto.prototype,
  'genreId',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'search должен быть строкой' }),
  ],
  ListMoviesQueryDto.prototype,
  'search',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (value === '' || value === undefined ? 1 : Number(value))),
    IsInt({ message: 'page должен быть целым числом' }),
    Min(1, { message: 'page не может быть меньше 1' }),
  ],
  ListMoviesQueryDto.prototype,
  'page',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (value === '' || value === undefined ? 20 : Number(value))),
    IsInt({ message: 'limit должен быть целым числом' }),
    Min(1, { message: 'limit не может быть меньше 1' }),
    Max(100, { message: 'limit не может превышать 100' }),
  ],
  ListMoviesQueryDto.prototype,
  'limit',
  void 0
);

export class CreateMovieDto {}

Reflect.decorate(
  [
    IsOptional(),
    Type(() => Number),
    IsInt({ message: 'tmdbId должен быть целым числом' }),
    Min(1, { message: 'tmdbId должен быть положительным числом' }),
  ],
  CreateMovieDto.prototype,
  'tmdbId',
  void 0
);
Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Название фильма должно быть строкой' }),
    IsNotEmpty({ message: 'Название фильма обязательно' }),
  ],
  CreateMovieDto.prototype,
  'title',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Оригинальное название должно быть строкой' }),
  ],
  CreateMovieDto.prototype,
  'originalTitle',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Описание должно быть строкой' }),
  ],
  CreateMovieDto.prototype,
  'description',
  void 0
);
Reflect.decorate(
  [
    Type(() => Number),
    IsInt({ message: 'Длительность должна быть целым числом' }),
    Min(1, { message: 'Длительность должна быть больше 0' }),
  ],
  CreateMovieDto.prototype,
  'durationMinutes',
  void 0
);
Reflect.decorate(
  [
    Type(() => Number),
    IsInt({ message: 'Год выхода должен быть целым числом' }),
    Min(1895, { message: 'Год выхода не может быть раньше 1895' }),
    Max(2100, { message: 'Год выхода не может быть позже 2100' }),
  ],
  CreateMovieDto.prototype,
  'releaseYear',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    IsUrl({}, { message: 'posterUrl должен быть корректным URL' }),
  ],
  CreateMovieDto.prototype,
  'posterUrl',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    IsUrl({}, { message: 'backdropUrl должен быть корректным URL' }),
  ],
  CreateMovieDto.prototype,
  'backdropUrl',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Возрастной рейтинг должен быть строкой' }),
  ],
  CreateMovieDto.prototype,
  'ageRating',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Type(() => Number),
    IsNumber({}, { message: 'Рейтинг должен быть числом' }),
    Min(0, { message: 'Рейтинг не может быть меньше 0' }),
    Max(10, { message: 'Рейтинг не может быть больше 10' }),
  ],
  CreateMovieDto.prototype,
  'rating',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    IsArray({ message: 'genreIds должен быть массивом' }),
    ArrayNotEmpty({ message: 'genreIds не может быть пустым массивом' }),
    Type(() => Number),
    IsInt({ each: true, message: 'Каждый genreId должен быть целым числом' }),
    Min(1, { each: true, message: 'Каждый genreId должен быть положительным' }),
  ],
  CreateMovieDto.prototype,
  'genreIds',
  void 0
);
