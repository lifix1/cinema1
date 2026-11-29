import { SeatType } from '@prisma/client';
import prisma from '../../db/prisma.ts';

export class HallRepository {
  async findAllActive() {
    return prisma.hall.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    return prisma.hall.findUnique({
      where: { id },
    });
  }

  async findSeatsByHallId(hallId: string) {
    return prisma.seat.findMany({
      where: { hallId, isActive: true },
      orderBy: [{ row: 'asc' }, { number: 'asc' }],
    });
  }

  async createWithSeats(data: {
    name: string;
    rows: number;
    seatsPerRow: number;
    vipRows?: number[];
    screenType?: string;
    soundSystem?: string;
  }) {
    const vipSet = new Set(data.vipRows ?? []);
    const seats: Array<{ row: number; number: number; seatType: SeatType }> = [];

    for (let row = 1; row <= data.rows; row++) {
      for (let number = 1; number <= data.seatsPerRow; number++) {
        seats.push({
          row,
          number,
          seatType: vipSet.has(row) ? SeatType.VIP : SeatType.STANDARD,
        });
      }
    }

    return prisma.hall.create({
      data: {
        name: data.name,
        totalSeats: data.rows * data.seatsPerRow,
        screenType: data.screenType ?? 'Standard',
        soundSystem: data.soundSystem ?? 'Dolby Digital',
        seats: {
          create: seats,
        },
      },
      include: {
        seats: {
          orderBy: [{ row: 'asc' }, { number: 'asc' }],
        },
      },
    });
  }
}

export const hallRepository = new HallRepository();
