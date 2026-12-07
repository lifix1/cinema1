import { Router } from 'express';
import { Role } from '@prisma/client';
import { sessionController } from '../controllers/session.controller.ts';
import { IdParamDto } from '../dto/common.dto.ts';
import { CreateSessionDto, ListSessionsQueryDto } from '../dto/session.dto.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';
import { validateDto } from '../middlewares/validation.middleware.ts';

const router = Router();

router.get('/', validateDto(ListSessionsQueryDto, 'query'), (req, res, next) =>
  sessionController.getAll(req, res, next)
);
router.get('/:id/seats-availability', validateDto(IdParamDto, 'params'), (req, res, next) =>
  sessionController.getSeatsAvailability(req, res, next)
);
router.post(
  '/',
  authenticate,
  authorize(Role.MANAGER, Role.ADMIN),
  validateDto(CreateSessionDto, 'body'),
  (req, res, next) => sessionController.create(req, res, next)
);

export default router;
