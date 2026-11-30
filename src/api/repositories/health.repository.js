import prisma from '../../db/prisma.js';

export class HealthRepository {
  async checkDatabase() {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1 AS connected`;
    return {
      connected: true,
      latencyMs: Date.now() - start,
    };
  }
}

export const healthRepository = new HealthRepository();
