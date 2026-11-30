import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class SearchTmdbQueryDto {}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Поисковый запрос должен быть строкой' }),
    IsNotEmpty({ message: 'Поисковый запрос обязателен' }),
  ],
  SearchTmdbQueryDto.prototype,
  'q',
  void 0
);

export class TmdbIdParamDto {}

Reflect.decorate(
  [
    Type(() => Number),
    IsInt({ message: 'ID фильма TMDB должен быть целым числом' }),
    Min(1, { message: 'ID фильма TMDB должен быть положительным числом' }),
  ],
  TmdbIdParamDto.prototype,
  'id',
  void 0
);
