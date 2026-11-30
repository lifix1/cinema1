import { sessionService } from '../services/session.service.js';

export class SessionController {
  async getAll(_req, res, next) {
    try {
      const query = res.locals.validatedQuery;
      const sessions = await sessionService.getSessions(query);
      return res.status(200).json(sessions);
    } catch (error) {
      return next(error);
    }
  }

  async getSeatsAvailability(req, res, next) {
    try {
      const params = res.locals.validatedParams || { id: req.params.id };
      const availability = await sessionService.getSeatsAvailability(params.id);
      return res.status(200).json(availability);
    } catch (error) {
      return next(error);
    }
  }

  async create(req, res, next) {
    try {
      const created = await sessionService.createSession(req.body);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }
}

export const sessionController = new SessionController();
