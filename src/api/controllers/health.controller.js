import { healthService } from '../services/health.service.js';

export class HealthController {
  async check(_req, res, next) {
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
