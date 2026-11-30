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

export class ListSessionsQueryDto {}

Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (value === '' ? undefined : value)),
    IsString({ message: 'Дата должна быть строкой' }),
    Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Дата должна быть в формате YYYY-MM-DD' }),
  ],
  ListSessionsQueryDto.prototype,
  'date',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)),
    IsString({ message: 'movieId должен быть строкой' }),
  ],
  ListSessionsQueryDto.prototype,
  'movieId',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)),
    IsString({ message: 'hallId должен быть строкой' }),
  ],
  ListSessionsQueryDto.prototype,
  'hallId',
  void 0
);

export class CreateSessionDto {
  sessionType = SessionType.FORMAT_2D;
}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'ID фильма должен быть строкой' }),
    IsNotEmpty({ message: 'ID фильма обязателен' }),
  ],
  CreateSessionDto.prototype,
  'movieId',
  void 0
);
Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'ID зала должен быть строкой' }),
    IsNotEmpty({ message: 'ID зала обязателен' }),
  ],
  CreateSessionDto.prototype,
  'hallId',
  void 0
);
Reflect.decorate(
  [IsISO8601({}, { message: 'startTime должен быть в формате ISO 8601' })],
  CreateSessionDto.prototype,
  'startTime',
  void 0
);
Reflect.decorate(
  [
    Type(() => Number),
    IsNumber({}, { message: 'Базовая цена должна быть числом' }),
    Min(0.01, { message: 'Базовая цена должна быть больше 0' }),
  ],
  CreateSessionDto.prototype,
  'basePrice',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    IsEnum(SessionType, { message: 'Недопустимый тип сеанса (FORMAT_2D, FORMAT_3D, FORMAT_IMAX)' }),
  ],
  CreateSessionDto.prototype,
  'sessionType',
  void 0
);
