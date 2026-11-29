import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { hallService } from '../services/hall.service.ts';

const createHallSchema = z.object({
  name: z.string().min(1, 'Название зала обязательно'),
  rows: z.number().int().min(1).max(30),
  seatsPerRow: z.number().int().min(1).max(40),
  vipRows: z.array(z.number().int().min(1)).optional(),
  screenType: z.string().optional(),
  soundSystem: z.string().optional(),
});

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
      const id = z.string().min(1).parse(req.params.id);
      const result = await hallService.getHallSeats(id);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = createHallSchema.parse(req.body);
      const created = await hallService.createHall(payload);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }
}

export const hallController = new HallController();
