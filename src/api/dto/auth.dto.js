import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)),
    IsEmail({}, { message: 'Некорректный формат email' }),
  ],
  RegisterDto.prototype,
  'email',
  void 0
);
Reflect.decorate(
  [
    IsString({ message: 'Пароль должен быть строкой' }),
    MinLength(6, { message: 'Пароль должен содержать минимум 6 символов' }),
  ],
  RegisterDto.prototype,
  'password',
  void 0
);
Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Имя должно быть строкой' }),
    IsNotEmpty({ message: 'Имя обязательно' }),
  ],
  RegisterDto.prototype,
  'firstName',
  void 0
);
Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Фамилия должна быть строкой' }),
    IsNotEmpty({ message: 'Фамилия обязательна' }),
  ],
  RegisterDto.prototype,
  'lastName',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Телефон должен быть строкой' }),
  ],
  RegisterDto.prototype,
  'phone',
  void 0
);

export class LoginDto {}

Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)),
    IsEmail({}, { message: 'Некорректный формат email' }),
  ],
  LoginDto.prototype,
  'email',
  void 0
);
Reflect.decorate(
  [
    IsString({ message: 'Пароль должен быть строкой' }),
    IsNotEmpty({ message: 'Пароль обязателен' }),
  ],
  LoginDto.prototype,
  'password',
  void 0
);

export class AdminQuickLoginDto {}

Reflect.decorate(
  [
    IsString({ message: 'Пароль должен быть строкой' }),
    IsNotEmpty({ message: 'Введите пароль администратора' }),
  ],
  AdminQuickLoginDto.prototype,
  'password',
  void 0
);

export class AdminClaimDto {}

Reflect.decorate(
  [
    IsString({ message: 'Пароль должен быть строкой' }),
    MinLength(6, { message: 'Пароль должен содержать минимум 6 символов' }),
  ],
  AdminClaimDto.prototype,
  'password',
  void 0
);
