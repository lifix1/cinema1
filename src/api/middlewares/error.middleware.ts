import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../errors/app-error.ts';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Ошибка валидации входных данных',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        error: 'CONFLICT',
        message: 'Запись с такими уникальными данными уже существует',
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'Запрашиваемый ресурс не найден',
      });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({
        error: 'FOREIGN_KEY_VIOLATION',
        message: 'Указана ссылка на несуществующую связанную запись',
      });
    }
    if (err.code === 'P1000' || err.code === 'P1001' || err.code === 'P1003') {
      return res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'База данных PostgreSQL недоступна',
      });
    }
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    return res.status(503).json({
      error: 'DATABASE_UNAVAILABLE',
      message: 'Не удалось подключиться к базе данных PostgreSQL',
    });
  }

  const message = err instanceof Error ? err.message : 'Внутренняя ошибка сервера';
  return res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message,
  });
}
