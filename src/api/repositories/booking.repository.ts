import { BookingStatus, PaymentStatus, Prisma, SeatType } from '@prisma/client';
import prisma from '../../db/prisma.ts';
import { AppError } from '../errors/app-error.ts';

export class BookingRepository {
  async createBookingTransaction(data: {
    bookingCode: string;
    userId?: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    sessionId: string;
    seatIds: string[];
  }) {
    try {
      return await prisma.$transaction(async (tx) => {
        const session = await tx.session.findUnique({
          where: { id: data.sessionId },
          include: { hall: true },
        });

        if (!session) {
          throw new AppError(404, 'SESSION_NOT_FOUND', 'Сеанс не найден');
        }

        if (session.status === 'CLOSED' || session.status === 'CANCELLED') {
          throw new AppError(400, 'SESSION_UNAVAILABLE', 'Продажа билетов на данный сеанс закрыта');
        }

        const seats = await tx.seat.findMany({
          where: {
            id: { in: data.seatIds },
            hallId: session.hallId,
            isActive: true,
          },
        });

        if (seats.length !== data.seatIds.length) {
          throw new AppError(400, 'INVALID_SEATS', 'Некоторые выбранные места не найдены в зале сеанса');
        }

        const basePrice = Number(session.basePrice);
        const seatPrices = seats.map((seat) => ({
          seatId: seat.id,
          price: seat.seatType === SeatType.VIP ? Number((basePrice * 1.3).toFixed(2)) : basePrice,
        }));

        const totalAmount = seatPrices.reduce((sum, item) => sum + item.price, 0);

        return tx.booking.create({
          data: {
            bookingCode: data.bookingCode,
            userId: data.userId,
            customerName: data.customerName,
            customerEmail: data.customerEmail,
            customerPhone: data.customerPhone,
            sessionId: data.sessionId,
            totalAmount,
            status: BookingStatus.CONFIRMED,
            paymentStatus: PaymentStatus.UNPAID,
            seats: {
              create: seatPrices.map((item) => ({
                sessionId: data.sessionId,
                seatId: item.seatId,
                price: item.price,
              })),
            },
          },
          include: {
            session: {
              include: {
                movie: { select: { id: true, title: true } },
                hall: { select: { id: true, name: true } },
              },
            },
            seats: {
              include: {
                seat: true,
              },
            },
          },
        });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new AppError(409, 'SEATS_ALREADY_BOOKED', 'Одно или несколько выбранных мест уже заняты');
      }
      throw error;
    }
  }

  async findByUserId(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        session: {
          include: {
            movie: { select: { id: true, title: true, posterUrl: true } },
            hall: { select: { id: true, name: true } },
          },
        },
        seats: {
          include: { seat: true },
        },
      },
    });
  }

  async findByCode(bookingCode: string) {
    return prisma.booking.findUnique({
      where: { bookingCode },
      include: {
        session: {
          include: {
            movie: { select: { id: true, title: true, ageRating: true } },
            hall: { select: { id: true, name: true } },
          },
        },
        seats: {
          include: { seat: true },
        },
      },
    });
  }

  async findById(id: string) {
    return prisma.booking.findUnique({
      where: { id },
      include: {
        seats: true,
      },
    });
  }

  async markPaid(id: string) {
    return prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
      },
    });
  }

  async cancelBookingTransaction(id: string, wasPaid: boolean) {
    return prisma.$transaction(async (tx) => {
      await tx.bookingSeat.deleteMany({
        where: { bookingId: id },
      });

      return tx.booking.update({
        where: { id },
        data: {
          status: BookingStatus.CANCELLED,
          paymentStatus: wasPaid ? PaymentStatus.REFUNDED : PaymentStatus.UNPAID,
        },
      });
    });
  }
}

export const bookingRepository = new BookingRepository();
