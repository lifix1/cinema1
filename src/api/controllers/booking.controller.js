import { AppError } from '../errors/app-error.js';
import { bookingService } from '../services/booking.service.js';

export class BookingController {
  async create(req, res, next) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const booking = await bookingService.createBooking(req.user.id, req.body);
      return res.status(201).json(booking);
    } catch (error) {
      return next(error);
    }
  }

  async getMy(req, res, next) {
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

  async verifyByCode(req, res, next) {
    try {
      const params = res.locals.validatedParams || { code: req.params.code };
      const booking = await bookingService.verifyByCode(params.code);
      return res.status(200).json(booking);
    } catch (error) {
      return next(error);
    }
  }

  async confirmPayment(req, res, next) {
    try {
      const params = res.locals.validatedParams || { id: req.params.id };
      const updated = await bookingService.confirmPayment(params.id);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }

  async cancel(req, res, next) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const params = res.locals.validatedParams || { id: req.params.id };
      const updated = await bookingService.cancelBooking(params.id, req.user.id, req.user.role);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }
}

export const bookingController = new BookingController();
