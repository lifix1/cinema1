import type { NextFunction, Request, Response } from 'express';
import type { IdParamDto } from '../dto/common.dto.ts';
import type { CreateHallDto } from '../dto/hall.dto.ts';
import { hallService } from '../services/hall.service.ts';

export class HallController {
  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const halls = await hallService.getHalls();
      return res.status(200).json(halls);
    } catch (error) {
      return next(error);
    }
  }

  async getSeats(req: Request, res: Response, next: NextFunction) {
    try {
      const params = (res.locals.validatedParams as IdParamDto | undefined) || {
        id: req.params.id,
      };
      const result = await hallService.getHallSeats(params.id);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = req.body as CreateHallDto;
      const created = await hallService.createHall(payload);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }
}

export const hallController = new HallController();
