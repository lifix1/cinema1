import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class SearchTmdbQueryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Поисковый запрос должен быть строкой' })
  @IsNotEmpty({ message: 'Поисковый запрос обязателен' })
  q!: string;
}

export class TmdbIdParamDto {
  @Type(() => Number)
  @IsInt({ message: 'ID фильма TMDB должен быть целым числом' })
  @Min(1, { message: 'ID фильма TMDB должен быть положительным числом' })
  id!: number;
}
