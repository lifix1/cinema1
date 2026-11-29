import { Router } from 'express';
import { Role } from '@prisma/client';
import { authController } from '../controllers/auth.controller.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';

const router = Router();

router.post('/register', (req, res, next) => authController.register(req, res, next));
router.post('/login', (req, res, next) => authController.login(req, res, next));
router.get(
  '/me',
  authenticate,
  authorize(Role.CUSTOMER, Role.CASHIER, Role.MANAGER, Role.ADMIN),
  (req, res, next) => authController.me(req, res, next)
);

export default router;
