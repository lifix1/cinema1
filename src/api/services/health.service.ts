import { getMongoStatus } from '../../db/mongo.ts';
import { healthRepository } from '../repositories/health.repository.ts';

export class HealthService {
  async getHealthStatus() {
    const mongodb = getMongoStatus();

    try {
      const db = await healthRepository.checkDatabase();
      return {
        status: 'UP',
        database: {
          status: 'CONNECTED',
          provider: 'PostgreSQL',
          latencyMs: db.latencyMs,
        },
        mongodb,
        timestamp: new Date().toISOString(),
      };
    } catch {
      return {
        status: 'DEGRADED',
        database: {
          status: 'DISCONNECTED',
          provider: 'PostgreSQL',
        },
        mongodb,
        timestamp: new Date().toISOString(),
      };
    }
  }
}

export const healthService = new HealthService();
