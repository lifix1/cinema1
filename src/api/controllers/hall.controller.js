import { hallService } from '../services/hall.service.js';

export class HallController {
  async getAll(_req, res, next) {
    try {
      const halls = await hallService.getHalls();
      return res.status(200).json(halls);
    } catch (error) {
      return next(error);
    }
  }

  async getSeats(req, res, next) {
    try {
      const params = res.locals.validatedParams || { id: req.params.id };
      const result = await hallService.getHallSeats(params.id);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async create(req, res, next) {
    try {
      const created = await hallService.createHall(req.body);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }
}

export const hallController = new HallController();
