import type { NextFunction, Request, Response } from 'express';
import { SessionType } from '@prisma/client';
import { z } from 'zod';
import { sessionService } from '../services/session.service.ts';

const listSessionsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата должна быть в формате YYYY-MM-DD').optional(),
  movieId: z.string().min(1).optional(),
  hallId: z.string().min(1).optional(),
});

const createSessionSchema = z.object({
  movieId: z.string().min(1, 'ID фильма обязателен'),
  hallId: z.string().min(1, 'ID зала обязателен'),
  startTime: z.string().datetime({ message: 'startTime должен быть в формате ISO 8601' }),
  basePrice: z.number().positive('Базовая цена должна быть больше 0'),
  sessionType: z.nativeEnum(SessionType).default(SessionType.FORMAT_2D),
});

export class SessionController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = listSessionsQuerySchema.parse(req.query);
      const sessions = await sessionService.getSessions(query);
      return res.status(200).json(sessions);
    } catch (error) {
      return next(error);
    }
  }

  async getSeatsAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const id = z.string().min(1).parse(req.params.id);
      const availability = await sessionService.getSeatsAvailability(id);
      return res.status(200).json(availability);
    } catch (error) {
      return next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = createSessionSchema.parse(req.body);
      const created = await sessionService.createSession(payload);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }
}

export const sessionController = new SessionController();
