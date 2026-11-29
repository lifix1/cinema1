import type { NextFunction, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../errors/app-error.ts';
import { bookingService } from '../services/booking.service.ts';
import type { AuthenticatedRequest } from '../types/api.types.ts';

const createBookingSchema = z.object({
  sessionId: z.string().min(1, 'ID сеанса обязателен'),
  seatIds: z.array(z.string().min(1)).min(1, 'Необходимо выбрать минимум одно место'),
  customerName: z.string().min(1, 'Имя клиента обязательно'),
  customerEmail: z.string().email('Некорректный email клиента'),
  customerPhone: z.string().min(5, 'Телефон клиента обязателен'),
});

export class BookingController {
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const payload = createBookingSchema.parse(req.body);
      const booking = await bookingService.createBooking(req.user.id, payload);
      return res.status(201).json(booking);
    } catch (error) {
      return next(error);
    }
  }

  async getMy(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const bookings = await bookingService.getMyBookings(req.user.id);
      return res.status(200).json(bookings);
    } catch (error) {
      return next(error);
    }
  }

  async verifyByCode(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const code = z.string().min(1).parse(req.params.code);
      const booking = await bookingService.verifyByCode(code);
      return res.status(200).json(booking);
    } catch (error) {
      return next(error);
    }
  }

  async confirmPayment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const id = z.string().min(1).parse(req.params.id);
      const updated = await bookingService.confirmPayment(id);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }

  async cancel(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const id = z.string().min(1).parse(req.params.id);
      const updated = await bookingService.cancelBooking(id, req.user.id, req.user.role);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }
}

export const bookingController = new BookingController();
