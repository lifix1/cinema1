import type { NextFunction, Request, Response } from 'express';
import { healthService } from '../services/health.service.ts';

export class HealthController {
  async check(_req: Request, res: Response, next: NextFunction) {
    try {
      const health = await healthService.getHealthStatus();
      const statusCode = health.status === 'UP' ? 200 : 503;
      return res.status(statusCode).json(health);
    } catch (error) {
      return next(error);
    }
  }
}

export const healthController = new HealthController();
