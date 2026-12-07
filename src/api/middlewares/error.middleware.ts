import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { AppError } from '../errors/app-error.ts';
import { errorLogService } from '../services/error-log.service.ts';
import type { AuthenticatedRequest } from '../types/api.types.ts';

interface ResolvedError {
  statusCode: number;
  errorCode: string;
  publicMessage: string;
  internalMessage: string;
  details?: unknown;
}

function resolveError(err: unknown): ResolvedError {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      errorCode: err.code,
      publicMessage: err.message,
      internalMessage: err.message,
      details: err.details,
    };
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return {
        statusCode: 409,
        errorCode: 'CONFLICT',
        publicMessage: 'Запись с такими уникальными данными уже существует',
        internalMessage: err.message,
      };
    }
    if (err.code === 'P2025') {
      return {
        statusCode: 404,
        errorCode: 'NOT_FOUND',
        publicMessage: 'Запрашиваемый ресурс не найден',
        internalMessage: err.message,
      };
    }
    if (err.code === 'P2003') {
      return {
        statusCode: 400,
        errorCode: 'FOREIGN_KEY_VIOLATION',
        publicMessage: 'Указана ссылка на несуществующую связанную запись',
        internalMessage: err.message,
      };
    }
    if (err.code === 'P1000' || err.code === 'P1001' || err.code === 'P1003') {
      return {
        statusCode: 503,
        errorCode: 'DATABASE_UNAVAILABLE',
        publicMessage: 'База данных PostgreSQL недоступна',
        internalMessage: err.message,
      };
    }
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    return {
      statusCode: 503,
      errorCode: 'DATABASE_UNAVAILABLE',
      publicMessage: 'Не удалось подключиться к базе данных PostgreSQL',
      internalMessage: err.message,
    };
  }

  return {
    statusCode: 500,
    errorCode: 'INTERNAL_SERVER_ERROR',
    publicMessage: 'Внутренняя ошибка сервера',
    internalMessage: err instanceof Error ? err.message : 'Unknown error',
  };
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const resolved = resolveError(err);
  const authReq = req as AuthenticatedRequest;

  void errorLogService.logError({
    level: resolved.statusCode >= 500 ? 'ERROR' : 'WARN',
    statusCode: resolved.statusCode,
    errorCode: resolved.errorCode,
    message: resolved.internalMessage,
    stack: err instanceof Error ? err.stack : undefined,
    method: req.method,
    path: req.path,
    userId: authReq.user?.id,
    userRole: authReq.user?.role,
    details: resolved.details,
    userAgent: req.headers['user-agent'],
  });

  return res.status(resolved.statusCode).json({
    error: resolved.errorCode,
    message: resolved.publicMessage,
    ...(resolved.details !== undefined ? { details: resolved.details } : {}),
  });
}
