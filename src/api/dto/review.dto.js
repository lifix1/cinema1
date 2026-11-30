import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateReviewDto {}

Reflect.decorate(
  [
    Type(() => Number),
    IsInt({ message: 'Оценка должна быть целым числом' }),
    Min(1, { message: 'Минимальная оценка 1' }),
    Max(5, { message: 'Максимальная оценка 5' }),
  ],
  CreateReviewDto.prototype,
  'rating',
  void 0
);
Reflect.decorate(
  [
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString({ message: 'Текст отзыва должен быть строкой' }),
    MinLength(3, { message: 'Текст отзыва должен содержать минимум 3 символа' }),
  ],
  CreateReviewDto.prototype,
  'text',
  void 0
);

export class ModerateReviewDto {}

Reflect.decorate(
  [IsBoolean({ message: 'Поле isPublished должно быть логическим значением' })],
  ModerateReviewDto.prototype,
  'isPublished',
  void 0
);
