import crypto from 'crypto';
import { BookingStatus, PaymentStatus, Role } from '@prisma/client';
import { AppError } from '../errors/app-error.ts';
import { bookingRepository } from '../repositories/booking.repository.ts';

export class BookingService {
  async createBooking(
    actorId: string,
    input: {
      sessionId: string;
      seatIds: string[];
      customerName: string;
      customerEmail: string;
      customerPhone: string;
    }
  ) {
    const uniqueSeatIds = Array.from(new Set(input.seatIds));
    const bookingCode = `LUM-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;

    const booking = await bookingRepository.createBookingTransaction({
      bookingCode,
      userId: actorId,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      sessionId: input.sessionId,
      seatIds: uniqueSeatIds,
    });

    return {
      bookingId: booking.id,
      bookingCode: booking.bookingCode,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      totalAmount: Number(booking.totalAmount),
      ticketsCount: booking.seats.length,
      session: booking.session,
      seats: booking.seats.map((bs) => ({
        seatId: bs.seatId,
        row: bs.seat.row,
        number: bs.seat.number,
        seatType: bs.seat.seatType,
        price: Number(bs.price),
      })),
    };
  }

  async getMyBookings(userId: string) {
    return bookingRepository.findByUserId(userId);
  }

  async verifyByCode(code: string) {
    const booking = await bookingRepository.findByCode(code);
    if (!booking) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Бронирование с указанным кодом не найдено');
    }
    return booking;
  }

  async confirmPayment(bookingId: string) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Бронирование не найдено');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new AppError(400, 'BOOKING_CANCELLED', 'Невозможно оплатить отменённое бронирование');
    }

    if (booking.paymentStatus === PaymentStatus.PAID) {
      throw new AppError(409, 'ALREADY_PAID', 'Заказ уже оплачен');
    }

    return bookingRepository.markPaid(bookingId);
  }

  async cancelBooking(bookingId: string, actorId: string, actorRole: Role) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Бронирование не найдено');
    }

    if (actorRole === Role.CUSTOMER && booking.userId !== actorId) {
      throw new AppError(403, 'FORBIDDEN', 'Вы можете отменить только собственные бронирования');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new AppError(409, 'ALREADY_CANCELLED', 'Бронирование уже отменено');
    }

    return bookingRepository.cancelBookingTransaction(
      bookingId,
      booking.paymentStatus === PaymentStatus.PAID
    );
  }
}

export const bookingService = new BookingService();
