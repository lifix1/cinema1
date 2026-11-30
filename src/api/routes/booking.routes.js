import { Router } from 'express';
import { Role } from '@prisma/client';
import { bookingController } from '../controllers/booking.controller.js';
import { CreateBookingDto } from '../dto/booking.dto.js';
import { CodeParamDto, IdParamDto } from '../dto/common.dto.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateDto } from '../middlewares/validation.middleware.js';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize(Role.CUSTOMER, Role.CASHIER, Role.ADMIN),
  validateDto(CreateBookingDto, 'body'),
  (req, res, next) => bookingController.create(req, res, next)
);
router.get('/my', authenticate, authorize(Role.CUSTOMER, Role.ADMIN), (req, res, next) =>
  bookingController.getMy(req, res, next)
);
router.get(
  '/verify/:code',
  authenticate,
  authorize(Role.CASHIER, Role.MANAGER, Role.ADMIN),
  validateDto(CodeParamDto, 'params'),
  (req, res, next) => bookingController.verifyByCode(req, res, next)
);
router.post(
  '/:id/confirm-payment',
  authenticate,
  authorize(Role.CASHIER, Role.ADMIN),
  validateDto(IdParamDto, 'params'),
  (req, res, next) => bookingController.confirmPayment(req, res, next)
);
router.post(
  '/:id/cancel',
  authenticate,
  authorize(Role.CUSTOMER, Role.CASHIER, Role.ADMIN),
  validateDto(IdParamDto, 'params'),
  (req, res, next) => bookingController.cancel(req, res, next)
);

export default router;
