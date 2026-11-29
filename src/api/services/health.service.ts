import { healthRepository } from '../repositories/health.repository.ts';

export class HealthService {
  async getHealthStatus() {
    try {
      const db = await healthRepository.checkDatabase();
      return {
        status: 'UP',
        database: {
          status: 'CONNECTED',
          provider: 'PostgreSQL',
          latencyMs: db.latencyMs,
        },
        timestamp: new Date().toISOString(),
      };
    } catch {
      return {
        status: 'DEGRADED',
        database: {
          status: 'DISCONNECTED',
          provider: 'PostgreSQL',
        },
        timestamp: new Date().toISOString(),
      };
    }
  }
}

export const healthService = new HealthService();
