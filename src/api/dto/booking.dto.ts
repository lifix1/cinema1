import { Transform } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateBookingDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'ID сеанса должен быть строкой' })
  @IsNotEmpty({ message: 'ID сеанса обязателен' })
  sessionId!: string;

  @IsArray({ message: 'seatIds должен быть массивом' })
  @ArrayMinSize(1, { message: 'Необходимо выбрать минимум одно место' })
  @IsString({ each: true, message: 'Каждый идентификатор места должен быть строкой' })
  @IsNotEmpty({ each: true, message: 'Идентификатор места не может быть пустым' })
  seatIds!: string[];

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Имя клиента должно быть строкой' })
  @IsNotEmpty({ message: 'Имя клиента обязательно' })
  customerName!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Некорректный email клиента' })
  customerEmail!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Телефон клиента должен быть строкой' })
  @MinLength(5, { message: 'Телефон клиента обязателен' })
  customerPhone!: string;
}
