import { Transform, Type } from 'class-transformer';
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateHallDto {}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Название зала должно быть строкой' }),
    IsNotEmpty({ message: 'Название зала обязательно' }),
  ],
  CreateHallDto.prototype,
  'name',
  void 0
);
Reflect.decorate(
  [
    Type(() => Number),
    IsInt({ message: 'Количество рядов должно быть целым числом' }),
    Min(1, { message: 'Минимальное количество рядов: 1' }),
    Max(30, { message: 'Максимальное количество рядов: 30' }),
  ],
  CreateHallDto.prototype,
  'rows',
  void 0
);
Reflect.decorate(
  [
    Type(() => Number),
    IsInt({ message: 'Количество мест в ряду должно быть целым числом' }),
    Min(1, { message: 'Минимальное количество мест в ряду: 1' }),
    Max(40, { message: 'Максимальное количество мест в ряду: 40' }),
  ],
  CreateHallDto.prototype,
  'seatsPerRow',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    IsArray({ message: 'vipRows должен быть массивом' }),
    Type(() => Number),
    IsInt({ each: true, message: 'Номер VIP-ряда должен быть целым числом' }),
    Min(1, { each: true, message: 'Номер VIP-ряда должен быть не меньше 1' }),
  ],
  CreateHallDto.prototype,
  'vipRows',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'screenType должен быть строкой' }),
  ],
  CreateHallDto.prototype,
  'screenType',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'soundSystem должен быть строкой' }),
  ],
  CreateHallDto.prototype,
  'soundSystem',
  void 0
);
