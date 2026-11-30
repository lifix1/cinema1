import { SessionStatus } from '@prisma/client';
import prisma from '../../db/prisma.js';

export class SessionRepository {
  async findAll(params) {
    const where = {};

    if (params.movieId) {
      where.movieId = params.movieId;
    }

    if (params.hallId) {
      where.hallId = params.hallId;
    }

    if (params.date) {
      const startOfDay = new Date(`${params.date}T00:00:00.000Z`);
      const endOfDay = new Date(`${params.date}T23:59:59.999Z`);
      where.startTime = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    return prisma.session.findMany({
      where,
      orderBy: { startTime: 'asc' },
      include: {
        movie: {
          select: {
            id: true,
            title: true,
            durationMinutes: true,
            ageRating: true,
            posterUrl: true,
          },
        },
        hall: {
          select: {
            id: true,
            name: true,
            screenType: true,
            soundSystem: true,
          },
        },
      },
    });
  }

  async findByIdWithSeats(id) {
    return prisma.session.findUnique({
      where: { id },
      include: {
        movie: true,
        hall: {
          include: {
            seats: {
              where: { isActive: true },
              orderBy: [{ row: 'asc' }, { number: 'asc' }],
            },
          },
        },
        bookingSeats: {
          select: {
            seatId: true,
          },
        },
      },
    });
  }

  async findOverlapping(hallId, startTime, endTime) {
    return prisma.session.findFirst({
      where: {
        hallId,
        status: { not: SessionStatus.CANCELLED },
        AND: [
          { startTime: { lt: endTime } },
          { endTime: { gt: startTime } },
        ],
      },
    });
  }

  async create(data) {
    return prisma.session.create({
      data: {
        movieId: data.movieId,
        hallId: data.hallId,
        startTime: data.startTime,
        endTime: data.endTime,
        basePrice: data.basePrice,
        sessionType: data.sessionType,
        status: data.status ?? SessionStatus.OPEN,
      },
      include: {
        movie: true,
        hall: true,
      },
    });
  }
}

export const sessionRepository = new SessionRepository();
