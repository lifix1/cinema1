import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class ListErrorLogsQueryDto {
  limit = 20;
}

Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (value === '' || value === undefined ? 20 : Number(value))),
    IsInt({ message: 'limit должен быть целым числом' }),
    Min(1, { message: 'limit не может быть меньше 1' }),
    Max(100, { message: 'limit не может превышать 100' }),
  ],
  ListErrorLogsQueryDto.prototype,
  'limit',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (value === '' || value === undefined ? undefined : Number(value))),
    IsInt({ message: 'statusCode должен быть целым числом' }),
    Min(100, { message: 'statusCode должен быть не меньше 100' }),
    Max(599, { message: 'statusCode должен быть не больше 599' }),
  ],
  ListErrorLogsQueryDto.prototype,
  'statusCode',
  void 0
);
Reflect.decorate(
  [
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)),
    IsString({ message: 'errorCode должен быть строкой' }),
  ],
  ListErrorLogsQueryDto.prototype,
  'errorCode',
  void 0
);
