import { Router } from 'express';
import { Role } from '@prisma/client';
import { authController } from '../controllers/auth.controller.js';
import { AdminClaimDto, AdminQuickLoginDto, LoginDto, RegisterDto } from '../dto/auth.dto.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateDto } from '../middlewares/validation.middleware.js';

const router = Router();

router.post('/register', validateDto(RegisterDto, 'body'), (req, res, next) =>
  authController.register(req, res, next)
);
router.post('/login', validateDto(LoginDto, 'body'), (req, res, next) =>
  authController.login(req, res, next)
);
router.get('/admin-quick-status', (req, res, next) =>
  authController.adminQuickStatus(req, res, next)
);
router.post('/admin-claim', validateDto(AdminClaimDto, 'body'), (req, res, next) =>
  authController.claimAdmin(req, res, next)
);
router.post('/admin-quick-login', validateDto(AdminQuickLoginDto, 'body'), (req, res, next) =>
  authController.quickAdminLogin(req, res, next)
);
router.get(
  '/me',
  authenticate,
  authorize(Role.CUSTOMER, Role.CASHIER, Role.MANAGER, Role.ADMIN),
  (req, res, next) => authController.me(req, res, next)
);

export default router;
