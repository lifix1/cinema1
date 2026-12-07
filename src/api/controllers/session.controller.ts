import type { NextFunction, Request, Response } from 'express';
import type { IdParamDto } from '../dto/common.dto.ts';
import type { CreateSessionDto, ListSessionsQueryDto } from '../dto/session.dto.ts';
import { sessionService } from '../services/session.service.ts';

export class SessionController {
  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const query = res.locals.validatedQuery as ListSessionsQueryDto;
      const sessions = await sessionService.getSessions(query);
      return res.status(200).json(sessions);
    } catch (error) {
      return next(error);
    }
  }

  async getSeatsAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const params = (res.locals.validatedParams as IdParamDto | undefined) || {
        id: req.params.id,
      };
      const availability = await sessionService.getSeatsAvailability(params.id);
      return res.status(200).json(availability);
    } catch (error) {
      return next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = req.body as CreateSessionDto;
      const created = await sessionService.createSession(payload);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }
}

export const sessionController = new SessionController();
