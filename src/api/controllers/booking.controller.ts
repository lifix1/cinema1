import type { NextFunction, Response } from 'express';
import type { CreateBookingDto } from '../dto/booking.dto.ts';
import type { CodeParamDto, IdParamDto } from '../dto/common.dto.ts';
import { AppError } from '../errors/app-error.ts';
import { bookingService } from '../services/booking.service.ts';
import type { AuthenticatedRequest } from '../types/api.types.ts';

export class BookingController {
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const payload = req.body as CreateBookingDto;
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
      const params = (res.locals.validatedParams as CodeParamDto | undefined) || {
        code: req.params.code,
      };
      const booking = await bookingService.verifyByCode(params.code);
      return res.status(200).json(booking);
    } catch (error) {
      return next(error);
    }
  }

  async confirmPayment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const params = (res.locals.validatedParams as IdParamDto | undefined) || {
        id: req.params.id,
      };
      const updated = await bookingService.confirmPayment(params.id);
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
      const params = (res.locals.validatedParams as IdParamDto | undefined) || {
        id: req.params.id,
      };
      const updated = await bookingService.cancelBooking(params.id, req.user.id, req.user.role);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }
}

export const bookingController = new BookingController();
