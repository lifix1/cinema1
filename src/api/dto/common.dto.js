import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class IdParamDto {}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Идентификатор должен быть строкой' }),
    IsNotEmpty({ message: 'Идентификатор обязателен' }),
  ],
  IdParamDto.prototype,
  'id',
  void 0
);

export class MovieIdParamDto {}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'ID фильма должен быть строкой' }),
    IsNotEmpty({ message: 'ID фильма обязателен' }),
  ],
  MovieIdParamDto.prototype,
  'movieId',
  void 0
);

export class CodeParamDto {}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Код бронирования должен быть строкой' }),
    IsNotEmpty({ message: 'Код бронирования обязателен' }),
  ],
  CodeParamDto.prototype,
  'code',
  void 0
);
