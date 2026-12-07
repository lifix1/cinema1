import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import type { NextFunction, Response } from 'express';
import type { Role } from '@prisma/client';
import { AppError } from '../errors/app-error.ts';
import type { AuthenticatedRequest, AuthUserPayload } from '../types/api.types.ts';

const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

export function signAccessToken(payload: AuthUserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}

export function verifyAccessToken(token: string): AuthUserPayload {
  return jwt.verify(token, JWT_SECRET) as AuthUserPayload;
}

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация (Bearer token)'));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Токен авторизации отсутствует'));
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };
    return next();
  } catch {
    return next(new AppError(401, 'INVALID_TOKEN', 'Недействительный или истекший токен'));
  }
}

export function authorize(...allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          'FORBIDDEN',
          `Недостаточно прав. Требуется одна из ролей: ${allowedRoles.join(', ')}`
        )
      );
    }

    return next();
  };
}
