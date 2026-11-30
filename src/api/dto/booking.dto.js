import { Transform } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateBookingDto {}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'ID сеанса должен быть строкой' }),
    IsNotEmpty({ message: 'ID сеанса обязателен' }),
  ],
  CreateBookingDto.prototype,
  'sessionId',
  void 0
);
Reflect.decorate(
  [
    IsArray({ message: 'seatIds должен быть массивом' }),
    ArrayMinSize(1, { message: 'Необходимо выбрать минимум одно место' }),
    IsString({ each: true, message: 'Каждый идентификатор места должен быть строкой' }),
    IsNotEmpty({ each: true, message: 'Идентификатор места не может быть пустым' }),
  ],
  CreateBookingDto.prototype,
  'seatIds',
  void 0
);
Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Имя клиента должно быть строкой' }),
    IsNotEmpty({ message: 'Имя клиента обязательно' }),
  ],
  CreateBookingDto.prototype,
  'customerName',
  void 0
);
Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)),
    IsEmail({}, { message: 'Некорректный email клиента' }),
  ],
  CreateBookingDto.prototype,
  'customerEmail',
  void 0
);
Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Телефон клиента должен быть строкой' }),
    MinLength(5, { message: 'Телефон клиента обязателен' }),
  ],
  CreateBookingDto.prototype,
  'customerPhone',
  void 0
);
