import { Router } from 'express';
import { Role } from '@prisma/client';
import { sessionController } from '../controllers/session.controller.js';
import { IdParamDto } from '../dto/common.dto.js';
import { CreateSessionDto, ListSessionsQueryDto } from '../dto/session.dto.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateDto } from '../middlewares/validation.middleware.js';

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
