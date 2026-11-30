import { Router } from 'express';
import { Role } from '@prisma/client';
import { logController } from '../controllers/log.controller.js';
import { ListErrorLogsQueryDto } from '../dto/log.dto.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateDto } from '../middlewares/validation.middleware.js';

const router = Router();

router.get(
  '/errors',
  authenticate,
  authorize(Role.ADMIN),
  validateDto(ListErrorLogsQueryDto, 'query'),
  (req, res, next) => logController.getErrorLogs(req, res, next)
);

export default router;
