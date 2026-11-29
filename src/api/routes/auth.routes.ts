import { Router } from 'express';
import { Role } from '@prisma/client';
import { authController } from '../controllers/auth.controller.ts';
import { LoginDto, RegisterDto } from '../dto/auth.dto.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';
import { validateDto } from '../middlewares/validation.middleware.ts';

const router = Router();

router.post('/register', validateDto(RegisterDto, 'body'), (req, res, next) =>
  authController.register(req, res, next)
);
router.post('/login', validateDto(LoginDto, 'body'), (req, res, next) =>
  authController.login(req, res, next)
);
router.get(
  '/me',
  authenticate,
  authorize(Role.CUSTOMER, Role.CASHIER, Role.MANAGER, Role.ADMIN),
  (req, res, next) => authController.me(req, res, next)
);

export default router;
