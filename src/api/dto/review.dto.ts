import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateReviewDto {
  @Type(() => Number)
  @IsInt({ message: 'Оценка должна быть целым числом' })
  @Min(1, { message: 'Минимальная оценка 1' })
  @Max(5, { message: 'Максимальная оценка 5' })
  rating!: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Текст отзыва должен быть строкой' })
  @MinLength(3, { message: 'Текст отзыва должен содержать минимум 3 символа' })
  text!: string;
}

export class ModerateReviewDto {
  @IsBoolean({ message: 'Поле isPublished должно быть логическим значением' })
  isPublished!: boolean;
}
