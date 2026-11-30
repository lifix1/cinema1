import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AppError } from '../errors/app-error.js';

function collectValidationErrors(errors, parentPath = '') {
  const issues = [];

  for (const error of errors) {
    const fieldPath = parentPath ? `${parentPath}.${error.property}` : error.property;

    if (error.constraints) {
      for (const message of Object.values(error.constraints)) {
        issues.push({ field: fieldPath, message });
      }
    }

    if (error.children && error.children.length > 0) {
      issues.push(...collectValidationErrors(error.children, fieldPath));
    }
  }

  return issues;
}

export async function transformAndValidate(dtoClass, plain) {
  const safeInput = plain && typeof plain === 'object' && !Array.isArray(plain) ? plain : {};
  const instance = plainToInstance(dtoClass, safeInput, {
    enableImplicitConversion: false,
    exposeDefaultValues: true,
  });

  const errors = await validate(instance, {
    whitelist: true,
    forbidNonWhitelisted: false,
    validationError: { target: false },
  });

  if (errors.length > 0) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Ошибка валидации входных данных',
      collectValidationErrors(errors)
    );
  }

  return instance;
}

export function validateDto(dtoClass, source = 'body') {
  return async (req, res, next) => {
    try {
      const validated = await transformAndValidate(dtoClass, req[source]);
      if (source === 'body') {
        req.body = validated;
      } else if (source === 'query') {
        res.locals.validatedQuery = validated;
      } else {
        res.locals.validatedParams = validated;
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
