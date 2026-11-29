import { Router } from 'express';
import { Role } from '@prisma/client';
import { logController } from '../controllers/log.controller.ts';
import { ListErrorLogsQueryDto } from '../dto/log.dto.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';
import { validateDto } from '../middlewares/validation.middleware.ts';

const router = Router();

router.get(
  '/errors',
  authenticate,
  authorize(Role.ADMIN),
  validateDto(ListErrorLogsQueryDto, 'query'),
  (req, res, next) => logController.getErrorLogs(req, res, next)
);

export default router;
