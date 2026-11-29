import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class IdParamDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Идентификатор должен быть строкой' })
  @IsNotEmpty({ message: 'Идентификатор обязателен' })
  id!: string;
}

export class MovieIdParamDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'ID фильма должен быть строкой' })
  @IsNotEmpty({ message: 'ID фильма обязателен' })
  movieId!: string;
}

export class CodeParamDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Код бронирования должен быть строкой' })
  @IsNotEmpty({ message: 'Код бронирования обязателен' })
  code!: string;
}
